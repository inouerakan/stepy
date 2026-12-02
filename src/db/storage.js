import { openDB } from 'idb';
import { createStarterData, getDateKey } from './seedData';

const DB_NAME = 'stepy-db';
const DB_VERSION = 1;
const PREFS_KEY = 'stepy_ui_prefs_v1';

let dbPromise = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('folders')) {
          db.createObjectStore('folders', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('sets')) {
          db.createObjectStore('sets', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('cards')) {
          db.createObjectStore('cards', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('media')) {
          db.createObjectStore('media', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('activity')) {
          db.createObjectStore('activity', { keyPath: 'dateKey' });
        }
      },
    });
  }
  return dbPromise;
}

export function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      return {
        language: 'id',
        ttsLang: 'id-ID',
        dailyGoal: 10,
        seeded: false,
        ...JSON.parse(raw),
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    language: 'id',
    ttsLang: 'id-ID',
    dailyGoal: 10,
    seeded: false,
  };
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

export async function loadAllData() {
  const db = await getDb();
  let folders = await db.getAll('folders');
  let sets = await db.getAll('sets');
  let cards = await db.getAll('cards');
  const activityRows = await db.getAll('activity');

  const prefs = loadPrefs();
  if (!prefs.seeded && folders.length === 0 && sets.length === 0 && cards.length === 0) {
    const starter = createStarterData();
    const tx = db.transaction(['folders', 'sets', 'cards', 'activity'], 'readwrite');
    await Promise.all([
      ...starter.folders.map((f) => tx.objectStore('folders').put(f)),
      ...starter.sets.map((s) => tx.objectStore('sets').put(s)),
      ...starter.cards.map((c) => tx.objectStore('cards').put(c)),
      ...Object.values(starter.activity).map((a) => tx.objectStore('activity').put(a)),
      tx.done,
    ]);
    savePrefs({ ...prefs, seeded: true });
    return starter;
  }

  const activity = {};
  for (const row of activityRows) {
    activity[row.dateKey] = row;
  }
  if (!activity[getDateKey()]) {
    activity[getDateKey()] = {
      dateKey: getDateKey(),
      reviewedCount: 0,
      createdCount: 0,
      quizCorrect: 0,
      quizTotal: 0,
    };
  }

  folders.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  sets.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
  cards.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return { folders, sets, cards, activity };
}

export async function putRecord(storeName, record) {
  const db = await getDb();
  await db.put(storeName, record);
}

export async function deleteRecord(storeName, id) {
  const db = await getDb();
  await db.delete(storeName, id);
}

export async function saveMediaFile(file) {
  const dataUrl = await compressImageToDataUrl(file, 1100, 0.84);
  const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const record = {
    id,
    dataUrl,
    mimeType: file.type || 'image/webp',
    name: file.name || 'image',
    createdAt: Date.now(),
  };
  await putRecord('media', record);
  return record;
}

export async function compressImageToDataUrl(file, maxDim = 1100, quality = 0.84) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result));
      img.onload = () => {
        let { width, height } = img;
        if (width <= maxDim && height <= maxDim && file.size < 450 * 1024) {
          resolve(String(reader.result));
          return;
        }
        const scale = Math.min(1, maxDim / Math.max(width, height));
        const targetW = Math.round(width * scale);
        const targetH = Math.round(height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const out = canvas.toDataURL('image/webp', quality);
        resolve(out);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export async function exportBackupPayload() {
  const db = await getDb();
  const [folders, sets, cards, media, activity] = await Promise.all([
    db.getAll('folders'),
    db.getAll('sets'),
    db.getAll('cards'),
    db.getAll('media'),
    db.getAll('activity'),
  ]);
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    folders,
    sets,
    cards,
    media,
    activity,
  };
}

export async function importBackupPayload(payload) {
  if (!payload || !Array.isArray(payload.sets) || !Array.isArray(payload.cards)) {
    throw new Error('Invalid Stepy backup JSON');
  }
  const db = await getDb();
  const tx = db.transaction(['folders', 'sets', 'cards', 'media', 'activity'], 'readwrite');
  await Promise.all([
    ...(payload.folders || []).map((f) => tx.objectStore('folders').put(f)),
    ...payload.sets.map((s) => tx.objectStore('sets').put(s)),
    ...payload.cards.map((c) => tx.objectStore('cards').put(c)),
    ...(payload.media || []).map((m) => tx.objectStore('media').put(m)),
    ...(payload.activity || []).map((a) => tx.objectStore('activity').put(a)),
    tx.done,
  ]);
}

export async function restoreStarterDecks() {
  const starter = createStarterData();
  const db = await getDb();
  const tx = db.transaction(['folders', 'sets', 'cards', 'activity'], 'readwrite');
  await Promise.all([
    ...starter.folders.map((f) => tx.objectStore('folders').put(f)),
    ...starter.sets.map((s) => tx.objectStore('sets').put(s)),
    ...starter.cards.map((c) => tx.objectStore('cards').put(c)),
    ...Object.values(starter.activity).map((a) => tx.objectStore('activity').put(a)),
    tx.done,
  ]);
}
