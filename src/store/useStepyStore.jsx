import { useCallback, useEffect, useMemo, useState } from 'react';
import { getDateKey } from '../db/seedData';
import {
  deleteRecord,
  exportBackupPayload,
  importBackupPayload,
  loadAllData,
  loadPrefs,
  putRecord,
  restoreStarterDecks,
  saveMediaFile,
  savePrefs,
} from '../db/storage';
import { TRANSLATIONS } from '../i18n/translations';
import { StepyContext } from './stepyContext';

export function StepyProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [folders, setFolders] = useState([]);
  const [sets, setSets] = useState([]);
  const [cards, setCards] = useState([]);
  const [activity, setActivity] = useState({});
  const [prefs, setPrefs] = useState(() => loadPrefs());

  const applyData = useCallback((data) => {
    setFolders(data.folders);
    setSets(data.sets);
    setCards(data.cards);
    setActivity(data.activity);
  }, []);

  const hydrate = useCallback(async () => {
    const data = await loadAllData();
    applyData(data);
    setLoading(false);
  }, [applyData]);

  useEffect(() => {
    let active = true;
    loadAllData()
      .then((data) => {
        if (!active) return;
        applyData(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applyData]);

  const updatePrefs = useCallback((patch) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      savePrefs(next);
      return next;
    });
  }, []);

  const t = useMemo(() => TRANSLATIONS[prefs.language] || TRANSLATIONS.en, [prefs.language]);

  const bumpTodayActivity = useCallback(async (deltas) => {
    const key = getDateKey();
    setActivity((prev) => {
      const current = prev[key] || {
        dateKey: key,
        reviewedCount: 0,
        createdCount: 0,
        quizCorrect: 0,
        quizTotal: 0,
      };
      const updated = {
        ...current,
        reviewedCount: current.reviewedCount + (deltas.reviewedCount || 0),
        createdCount: current.createdCount + (deltas.createdCount || 0),
        quizCorrect: current.quizCorrect + (deltas.quizCorrect || 0),
        quizTotal: current.quizTotal + (deltas.quizTotal || 0),
      };
      putRecord('activity', updated);
      return { ...prev, [key]: updated };
    });
  }, []);

  // Folders CRUD
  const createFolder = useCallback(
    async ({ name, color = 'butter', icon = 'book' }) => {
      const folder = {
        id: `folder-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: name.trim() || 'Untitled Folder',
        color,
        icon,
        createdAt: Date.now(),
        order: folders.length,
      };
      setFolders((prev) => [...prev, folder]);
      await putRecord('folders', folder);
      return folder;
    },
    [folders.length]
  );

  const updateFolder = useCallback(async (id, patch) => {
    setFolders((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        const next = { ...f, ...patch };
        putRecord('folders', next);
        return next;
      })
    );
  }, []);

  const deleteFolder = useCallback(async (id) => {
    setFolders((prev) => prev.filter((f) => f.id !== id));
    setSets((prev) =>
      prev.map((s) => {
        if (s.folderId !== id) return s;
        const next = { ...s, folderId: null };
        putRecord('sets', next);
        return next;
      })
    );
    await deleteRecord('folders', id);
  }, []);

  // Sets CRUD
  const createSet = useCallback(
    async ({ title, description = '', color = 'butter', folderId = null, difficultyTag = 'Study' }) => {
      const now = Date.now();
      const newSet = {
        id: `set-${now}-${Math.random().toString(36).slice(2, 6)}`,
        folderId,
        title: title.trim() || 'Untitled Set',
        description: description.trim(),
        color,
        difficultyTag: difficultyTag.trim() || 'Study',
        createdAt: now,
        updatedAt: now,
      };
      setSets((prev) => [newSet, ...prev]);
      await putRecord('sets', newSet);
      return newSet;
    },
    []
  );

  const updateSet = useCallback(async (id, patch) => {
    setSets((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const next = { ...s, ...patch, updatedAt: Date.now() };
        putRecord('sets', next);
        return next;
      })
    );
  }, []);

  const deleteSet = useCallback(
    async (id) => {
      setSets((prev) => prev.filter((s) => s.id !== id));
      const toRemove = cards.filter((c) => c.setId === id);
      setCards((prev) => prev.filter((c) => c.setId !== id));
      await deleteRecord('sets', id);
      await Promise.all(toRemove.map((c) => deleteRecord('cards', c.id)));
    },
    [cards]
  );

  // Cards CRUD
  const createCard = useCallback(
    async ({ setId, frontHtml, backHtml, hintHtml = '' }) => {
      const now = Date.now();
      const setCardCount = cards.filter((c) => c.setId === setId).length;
      const newCard = {
        id: `card-${now}-${Math.random().toString(36).slice(2, 6)}`,
        setId,
        frontHtml,
        backHtml,
        hintHtml,
        status: 'new',
        ease: 2.5,
        interval: 0,
        repetitions: 0,
        dueAt: now,
        lastReviewedAt: null,
        order: setCardCount,
      };
      setCards((prev) => [...prev, newCard]);
      await putRecord('cards', newCard);
      await updateSet(setId, {});
      await bumpTodayActivity({ createdCount: 1 });
      return newCard;
    },
    [bumpTodayActivity, cards, updateSet]
  );

  const updateCard = useCallback(async (id, patch) => {
    setCards((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const next = { ...c, ...patch };
        putRecord('cards', next);
        return next;
      })
    );
  }, []);

  const deleteCard = useCallback(async (id) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
    await deleteRecord('cards', id);
  }, []);

  // SM-2 style study rating
  const rateCard = useCallback(
    async (cardId, rating) => {
      const now = Date.now();
      const oneDay = 86400000;
      setCards((prev) =>
        prev.map((card) => {
          if (card.id !== cardId) return card;
          let ease = card.ease ?? 2.5;
          let repetitions = card.repetitions ?? 0;
          let interval = card.interval ?? 0;
          let status = 'learning';

          if (rating === 'again') {
            repetitions = 0;
            interval = 0;
            ease = Math.max(1.3, ease - 0.2);
            status = 'learning';
          } else if (rating === 'hard') {
            repetitions += 1;
            interval = Math.max(1, Math.round(interval * 1.2) || 1);
            ease = Math.max(1.3, ease - 0.08);
            status = 'learning';
          } else if (rating === 'good') {
            repetitions += 1;
            interval = repetitions === 1 ? 1 : repetitions === 2 ? 3 : Math.round(interval * ease);
            status = repetitions >= 2 ? 'mastered' : 'learning';
          } else if (rating === 'easy') {
            repetitions += 1;
            ease = Math.min(3.0, ease + 0.15);
            interval = repetitions === 1 ? 3 : Math.round((interval || 2) * ease * 1.25);
            status = 'mastered';
          }

          const updated = {
            ...card,
            ease,
            repetitions,
            interval,
            status,
            dueAt: now + interval * oneDay,
            lastReviewedAt: now,
          };
          putRecord('cards', updated);
          return updated;
        })
      );
      await bumpTodayActivity({ reviewedCount: 1 });
    },
    [bumpTodayActivity]
  );

  const logQuizResult = useCallback(
    async (isCorrect) => {
      await bumpTodayActivity({
        reviewedCount: 1,
        quizTotal: 1,
        quizCorrect: isCorrect ? 1 : 0,
      });
    },
    [bumpTodayActivity]
  );

  const uploadImage = useCallback(async (file) => {
    const media = await saveMediaFile(file);
    return media.dataUrl;
  }, []);

  const exportBackup = useCallback(async () => {
    return exportBackupPayload();
  }, []);

  const importBackup = useCallback(
    async (payload) => {
      await importBackupPayload(payload);
      await hydrate();
    },
    [hydrate]
  );

  const importFlashcardSet = useCallback(
    async ({ mode = 'new', targetSetId = null, newSetMeta = {}, parsedCards = [] }) => {
      if (!parsedCards.length) return null;
      let resolvedSetId = targetSetId;
      let resolvedSet = sets.find((s) => s.id === targetSetId) || null;

      if (mode === 'new' || !resolvedSet) {
        resolvedSet = await createSet({
          title: newSetMeta.title || 'Imported Flashcard Set',
          description: newSetMeta.description || '',
          color: newSetMeta.color || 'sky',
          folderId: newSetMeta.folderId || null,
          difficultyTag: newSetMeta.difficultyTag || 'Imported',
        });
        resolvedSetId = resolvedSet.id;
      }

      const now = Date.now();
      const existingCount = cards.filter((c) => c.setId === resolvedSetId).length;
      const newRecords = parsedCards.map((c, idx) => ({
        id: `card-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        setId: resolvedSetId,
        frontHtml: c.frontHtml,
        backHtml: c.backHtml,
        hintHtml: c.hintHtml || '',
        status: 'new',
        ease: 2.5,
        interval: 0,
        repetitions: 0,
        dueAt: now,
        lastReviewedAt: null,
        order: existingCount + idx,
      }));

      setCards((prev) => [...prev, ...newRecords]);
      await Promise.all(newRecords.map((rec) => putRecord('cards', rec)));
      if (mode === 'existing' && resolvedSet) {
        await updateSet(resolvedSetId, {});
      }
      await bumpTodayActivity({ createdCount: newRecords.length });
      return { set: resolvedSet, count: newRecords.length };
    },
    [bumpTodayActivity, cards, createSet, sets, updateSet]
  );

  const restoreStarter = useCallback(async () => {
    await restoreStarterDecks();
    await hydrate();
  }, [hydrate]);

  const streakDays = useMemo(() => {
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 60; i += 1) {
      const d = new Date(today.getTime() - i * 86400000);
      const row = activity[getDateKey(d)];
      if (row && (row.reviewedCount > 0 || row.createdCount > 0)) {
        streak += 1;
      } else if (i > 0) {
        break;
      }
    }
    return streak;
  }, [activity]);

  const value = {
    loading,
    folders,
    sets,
    cards,
    activity,
    prefs,
    t,
    streakDays,
    updatePrefs,
    createFolder,
    updateFolder,
    deleteFolder,
    createSet,
    updateSet,
    deleteSet,
    createCard,
    updateCard,
    deleteCard,
    rateCard,
    logQuizResult,
    uploadImage,
    exportBackup,
    importBackup,
    importFlashcardSet,
    restoreStarter,
  };

  return <StepyContext.Provider value={value}>{children}</StepyContext.Provider>;
}
