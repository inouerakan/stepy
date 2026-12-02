import { Check, Download, Flame, Globe, Minus, RotateCcw, Sparkles, Upload, Volume2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import { getDateKey } from '../../db/seedData';
import { useStepy } from '../../store/stepyContext';
import { StudyMoodSticker } from '../ui/PastelDecorations';

export function StatsView() {
  const { t, cards, activity, prefs, updatePrefs, exportBackup, importBackup, restoreStarter } =
    useStepy();
  const importRef = useRef(null);
  const [notice, setNotice] = useState('');

  const totalCards = cards.length;
  const masteredCount = cards.filter((c) => c.status === 'mastered').length;
  const learningCount = cards.filter((c) => c.status === 'learning').length;
  const todayStats = activity[getDateKey()] || { reviewedCount: 0 };

  // Build 28-day colorful bento calendar grid (inspired by Image 2 Mood Calendar)
  const calendarTiles = useMemo(() => {
    const tiles = [];
    const today = new Date();
    for (let i = 27; i >= 0; i -= 1) {
      const d = new Date(today.getTime() - i * 86400000);
      const key = getDateKey(d);
      const row = activity[key];
      const count = (row?.reviewedCount || 0) + (row?.createdCount || 0);
      let bg = 'bg-canvas-soft text-ink-muted';
      let level = 'none';
      if (count >= 8) {
        bg = 'bg-lime text-ink';
        level = 'high';
      } else if (count >= 4) {
        bg = 'bg-butter text-ink';
        level = 'mid';
      } else if (count >= 1) {
        bg = 'bg-sky text-ink';
        level = 'low';
      }
      tiles.push({ key, dayNum: d.getDate(), count, bg, level, isToday: i === 0 });
    }
    return tiles;
  }, [activity]);

  const handleExport = async () => {
    const payload = await exportBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stepy-backup-${getDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice('Exported JSON!');
    setTimeout(() => setNotice(''), 2500);
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importBackup(JSON.parse(text));
      setNotice('Backup imported!');
    } catch {
      setNotice('Invalid JSON file');
    }
    e.target.value = '';
    setTimeout(() => setNotice(''), 2500);
  };

  const handleRestoreStarter = async () => {
    await restoreStarter();
    setNotice('Trigonometry starter restored!');
    setTimeout(() => setNotice(''), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-ink">{t.stats.title}</h2>
          <p className="text-xs sm:text-sm font-medium text-ink-muted">{t.stats.subtitle}</p>
        </div>
        {notice && (
          <span className="px-4 py-1.5 rounded-full bg-ink text-lime text-xs font-extrabold">
            {notice}
          </span>
        )}
      </div>

      {/* Stat Bento Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatBento label={t.stats.totalCards} value={totalCards} color="bg-butter" />
        <StatBento label={t.stats.mastered} value={masteredCount} color="bg-lime" />
        <StatBento label={t.stats.learning} value={learningCount} color="bg-sky" />
        <StatBento label={t.stats.reviewsToday} value={todayStats.reviewedCount} color="bg-blossom" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Monthly Mood-Style Activity Calendar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-6 bg-surface rounded-[32px] p-5 sm:p-6 border border-ink/10 shadow-2xs space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-ink">{t.stats.calendarTitle}</h3>
            <StudyMoodSticker mood="happy" size={40} float />
          </div>

          <div className="grid grid-cols-7 gap-2">
            {calendarTiles.map((tile) => (
              <div
                key={tile.key}
                title={`${tile.key}: ${tile.count} reviews`}
                className={`${tile.bg} rounded-2xl aspect-square flex flex-col items-center justify-center p-1 transition-transform hover:scale-105 ${
                  tile.isToday ? 'ring-2 ring-ink' : ''
                }`}
              >
                <span className="leading-none flex items-center justify-center">
                  {tile.level === 'high' ? (
                    <Flame className="w-3.5 h-3.5" />
                  ) : tile.level === 'mid' ? (
                    <Sparkles className="w-3.5 h-3.5" />
                  ) : tile.level === 'low' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Minus className="w-3.5 h-3.5 opacity-50" />
                  )}
                </span>
                <span className="text-[10px] font-extrabold mt-1 opacity-75">{tile.dayNum}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Settings & Backup Column */}
        <div className="lg:col-span-6 space-y-4">
          {/* Language & TTS Preferences */}
          <div className="bg-surface rounded-3xl p-4 sm:p-5 border border-ink/10 shadow-2xs space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-lavender flex items-center justify-center text-ink shrink-0">
                  <Globe className="w-4 h-4" />
                </span>
                <span className="text-xs sm:text-sm font-extrabold text-ink">{t.stats.languageSetting}</span>
              </div>
              <div className="grid grid-cols-2 sm:flex items-center gap-1 bg-canvas-soft p-1 rounded-full w-full sm:w-auto">
                {[
                  { id: 'id', label: 'Indonesia' },
                  { id: 'en', label: 'English' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updatePrefs({ language: opt.id })}
                    className={`px-3 py-1.5 sm:py-1 rounded-full text-[11px] font-extrabold transition-colors cursor-pointer ${
                      prefs.language === opt.id ? 'bg-ink text-white' : 'text-ink-muted'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-ink/8">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-mint flex items-center justify-center text-ink shrink-0">
                  <Volume2 className="w-4 h-4" />
                </span>
                <span className="text-xs sm:text-sm font-extrabold text-ink">{t.stats.ttsSetting}</span>
              </div>
              <select
                value={prefs.ttsLang}
                onChange={(e) => updatePrefs({ ttsLang: e.target.value })}
                className="w-full sm:w-auto rounded-full bg-canvas-soft px-3 py-2 sm:py-1.5 text-[11px] font-extrabold text-ink outline-none"
              >
                <option value="id-ID">Bahasa Indonesia (id-ID)</option>
                <option value="en-US">English US (en-US)</option>
                <option value="en-GB">English UK (en-GB)</option>
                <option value="ja-JP">Japanese (ja-JP)</option>
              </select>
            </div>
          </div>

          {/* Backup & Starter Decks */}
          <div className="bg-peach rounded-3xl p-4 sm:p-5 border border-ink/10 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-extrabold text-ink">{t.stats.backupTitle}</h3>
              <span className="text-[11px] font-bold text-ink/75">{t.stats.statusSaved}</span>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 pt-0.5">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-ink text-white px-3 py-2.5 sm:py-2 text-[11px] sm:text-xs font-extrabold cursor-pointer min-w-0"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.stats.exportJson}</span>
              </button>

              <button
                type="button"
                onClick={() => importRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-surface text-ink px-3 py-2.5 sm:py-2 text-[11px] sm:text-xs font-extrabold border border-ink/10 cursor-pointer min-w-0"
              >
                <Upload className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.stats.importJson}</span>
              </button>
              <input
                ref={importRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />

              <button
                type="button"
                onClick={handleRestoreStarter}
                className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-white/75 text-ink px-3.5 py-2.5 sm:py-2 text-[11px] sm:text-xs font-extrabold border border-ink/10 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.stats.resetStarter}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatBento({ label, value, color }) {
  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.02 }}
      className={`${color} rounded-[28px] p-5 border border-ink/8 shadow-2xs`}
    >
      <div className="text-xs font-extrabold text-ink/75">{label}</div>
      <div className="text-3xl font-black text-ink mt-1">{value}</div>
    </motion.div>
  );
}
