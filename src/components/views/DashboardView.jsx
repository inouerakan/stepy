import { ArrowRight, CheckCircle2, Flame, Play, Plus, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { getDateKey } from '../../db/seedData';
import { useStepy } from '../../store/stepyContext';
import { getTheme } from '../../utils/theme';
import { FolderIcon } from '../ui/FolderIcon';
import { ProgressRing, ScallopBadge, StackedDeckVisual, StudyMoodSticker } from '../ui/PastelDecorations';

const bentoContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const bentoItem = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 280, damping: 24 },
  },
};

export function DashboardView({
  searchQuery,
  onOpenSet,
  onStartStudy,
  onNavigateLibrary,
  onOpenEditor,
  onCreateSet,
}) {
  const { t, folders, sets, cards, activity, prefs, streakDays } = useStepy();

  const todayKey = getDateKey();
  const todayStats = activity[todayKey] || { reviewedCount: 0, createdCount: 0 };
  const goalProgress = Math.min(
    100,
    Math.round((todayStats.reviewedCount / (prefs.dailyGoal || 10)) * 100)
  );

  // 7-day calendar strip
  const weekDays = useMemo(() => {
    const days = [];
    const now = new Date();
    const locale = prefs.language === 'id' ? 'id-ID' : 'en-US';
    for (let i = -3; i <= 3; i += 1) {
      const d = new Date(now.getTime() + i * 86400000);
      const key = getDateKey(d);
      const row = activity[key];
      days.push({
        key,
        weekday: d.toLocaleDateString(locale, { weekday: 'short' }),
        dayNum: d.getDate(),
        isToday: i === 0,
        hasActivity: Boolean(row && (row.reviewedCount > 0 || row.createdCount > 0)),
      });
    }
    return days;
  }, [activity, prefs.language]);

  const filteredSets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sets;
    return sets.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        (s.description || '').toLowerCase().includes(q) ||
        (s.difficultyTag || '').toLowerCase().includes(q)
    );
  }, [sets, searchQuery]);

  const primarySet = filteredSets[0] || sets[0];
  const [selectedQuizSetId, setSelectedQuizSetId] = useState('');
  const quizTargetSet =
    sets.find((s) => s.id === selectedQuizSetId) ||
    sets.find((s) => cards.filter((c) => c.setId === s.id).length >= 2) ||
    primarySet;

  return (
    <motion.div
      variants={bentoContainer}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Editorial Title + Quick Action Strip */}
      <motion.section
        variants={bentoItem}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-3"
      >
        <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-ink leading-[1.1]">
          Discover,{' '}
          <span className="font-editorial font-normal italic text-3xl sm:text-5xl">Create,</span>{' '}
          Master
        </h2>

        <div className="flex items-center gap-2">
          <motion.span
            whileHover={{ scale: 1.05 }}
            className="inline-flex items-center gap-1.5 rounded-full bg-butter px-3.5 py-1.5 text-xs font-extrabold text-ink shadow-2xs"
          >
            <Flame className="w-3.5 h-3.5" />
            {streakDays} {t.home.streakDays}
          </motion.span>
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onOpenEditor(primarySet?.id)}
            className="sm:hidden inline-flex items-center gap-1.5 rounded-full bg-surface border border-ink/10 px-3.5 py-1.5 text-xs font-extrabold text-ink cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.quickAdd.newCard}</span>
          </motion.button>
        </div>
      </motion.section>

      {/* Top Bento Row: Symmetrical Alignment */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Lavender Daily Challenge Banner */}
        <motion.div
          variants={bentoItem}
          whileHover={{ y: -2 }}
          className="lg:col-span-7 bg-lavender rounded-[30px] p-5 sm:p-6 flex items-center justify-between gap-4 shadow-xs border border-ink/6 relative overflow-hidden"
        >
          <div className="space-y-2.5 max-w-md relative z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-[11px] font-extrabold text-ink">
              <Sparkles className="w-3 h-3" />
              {todayStats.reviewedCount}/{prefs.dailyGoal || 10} {t.home.todayDone}
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-ink leading-tight">
              {t.home.dailyChallenge}
            </h3>
            <p className="text-xs sm:text-sm font-medium text-ink/75">{t.home.dailySubtitle}</p>
            <motion.button
              type="button"
              whileHover={{ scale: 1.03, x: 2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => primarySet && onStartStudy(primarySet.id, 'flip')}
              className="inline-flex items-center gap-2 rounded-full bg-ink text-white px-5 py-2.5 text-xs sm:text-sm font-extrabold shadow-md cursor-pointer mt-1"
            >
              <span>{t.home.startReview}</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>

          <div className="shrink-0 bg-white/60 backdrop-blur-xs rounded-[26px] p-3 border border-white/60">
            <ProgressRing
              progress={goalProgress}
              size={84}
              strokeWidth={8}
              fillColor="#111111"
              trackColor="rgba(17,17,17,0.14)"
              label={`${goalProgress}%`}
              sublabel={`${todayStats.reviewedCount} cards`}
            />
          </div>
        </motion.div>

        {/* Right: 7-Day Strip + Continue Studying */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <motion.div
            variants={bentoItem}
            className="bg-surface rounded-[28px] p-4 border border-ink/8 shadow-2xs"
          >
            <div className="grid grid-cols-7 gap-1.5">
              {weekDays.map((d) => (
                <motion.div
                  key={d.key}
                  whileHover={{ y: -2 }}
                  className={`flex flex-col items-center justify-center py-3 rounded-full transition-colors ${
                    d.isToday
                      ? 'bg-ink text-white shadow-md'
                      : d.hasActivity
                      ? 'bg-butter/60 text-ink'
                      : 'bg-canvas-soft text-ink'
                  }`}
                >
                  <span
                    className={`text-[10px] font-bold ${d.isToday ? 'text-white/75' : 'text-ink-muted'}`}
                  >
                    {d.weekday}
                  </span>
                  <span className="text-xs sm:text-sm font-extrabold mt-0.5">{d.dayNum}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {primarySet && (
            <motion.div
              variants={bentoItem}
              whileHover={{ y: -3, scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onOpenSet(primarySet.id)}
              className="flex-1 bg-butter rounded-[28px] p-4 sm:p-5 flex items-center justify-between gap-3 cursor-pointer border border-ink/8 shadow-2xs"
            >
              <div className="min-w-0">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-ink/70">
                  {t.home.yourPlan}
                </span>
                <h4 className="text-base sm:text-lg font-extrabold text-ink truncate mt-0.5">
                  {primarySet.title}
                </h4>
                <p className="text-xs font-semibold text-ink/75 mt-0.5">
                  {cards.filter((c) => c.setId === primarySet.id).length} {t.home.cardsLabel}
                </p>
              </div>
              <StackedDeckVisual />
            </motion.div>
          )}
        </div>
      </div>

      {/* Middle Bento Row: Constant-Height Quiz CTA Card + Recent Sets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Constant-Height Lime Quiz CTA Card */}
        <motion.div
          variants={bentoItem}
          whileHover={{ y: -3 }}
          className="lg:col-span-5 bg-lime rounded-[30px] p-5 sm:p-6 border border-ink/10 flex flex-col justify-between min-h-[300px] shadow-xs relative overflow-hidden"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-xs font-extrabold text-ink">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {t.home.quickQuizTitle}
              </span>
              <div className="flex items-center gap-1.5">
                <ScallopBadge color="#F6D96B" size={38} spin>
                  <Sparkles className="w-4 h-4" />
                </ScallopBadge>
                <StudyMoodSticker mood="spark" size={38} float />
              </div>
            </div>

            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-ink leading-tight">
                {t.home.quickQuizQuestion}
              </h3>
              <p className="text-xs sm:text-sm font-medium text-ink/75 mt-1.5 leading-relaxed">
                {t.home.quickQuizDesc}
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-4">
            {sets.length > 0 && (
              <select
                value={quizTargetSet?.id || ''}
                onChange={(e) => setSelectedQuizSetId(e.target.value)}
                className="w-full rounded-2xl bg-white/75 px-3.5 py-2.5 text-xs sm:text-sm font-extrabold text-ink outline-none border border-ink/10 cursor-pointer"
              >
                {sets.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} ({cards.filter((c) => c.setId === s.id).length} {t.home.cardsLabel})
                  </option>
                ))}
              </select>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                disabled={!quizTargetSet}
                onClick={() => quizTargetSet && onStartStudy(quizTargetSet.id, 'quiz')}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-ink text-white px-5 py-3 text-xs sm:text-sm font-extrabold shadow-md disabled:opacity-40 cursor-pointer"
              >
                <span>{t.home.startQuizBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.95 }}
                disabled={!quizTargetSet}
                onClick={() => quizTargetSet && onStartStudy(quizTargetSet.id, 'flip')}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white/80 text-ink px-4 py-3 text-xs sm:text-sm font-extrabold border border-ink/10 disabled:opacity-40 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{t.study.flipMode}</span>
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Recent Sets Grid */}
        <motion.div variants={bentoItem} className="lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-ink">{t.home.featuredSets}</h3>
            <button
              type="button"
              onClick={onNavigateLibrary}
              className="text-xs font-extrabold text-ink-muted hover:text-ink cursor-pointer"
            >
              {t.home.viewAll} →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 flex-1">
            {filteredSets.slice(0, 4).map((set, idx) => {
              const theme = getTheme(set.color);
              const setCards = cards.filter((c) => c.setId === set.id);
              const mastered = setCards.filter((c) => c.status === 'mastered').length;
              return (
                <motion.div
                  key={set.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * idx, type: 'spring', stiffness: 280, damping: 24 }}
                  whileHover={{ y: -4, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onOpenSet(set.id)}
                  className={`${theme.bg} rounded-[28px] p-5 flex flex-col justify-between min-h-[152px] cursor-pointer border border-ink/8 shadow-2xs`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-white/55 text-[11px] font-extrabold text-ink">
                      {set.difficultyTag || 'Study'}
                    </span>
                    <span className="text-xs font-extrabold text-ink/75">
                      {setCards.length} {t.home.cardsLabel}
                    </span>
                  </div>

                  <div className="mt-3">
                    <h4 className="text-base sm:text-lg font-extrabold text-ink leading-snug line-clamp-2">
                      {set.title}
                    </h4>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-[11px] font-bold text-ink/70">
                        {mastered}/{setCards.length} {t.home.masteredLabel}
                      </span>
                      <span className="w-8 h-8 rounded-full bg-ink text-white flex items-center justify-center">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {filteredSets.length === 0 && (
              <div className="col-span-full bg-surface rounded-[28px] p-8 text-center border border-ink/10">
                <p className="text-sm font-bold text-ink-muted">{t.library.emptySets}</p>
                <button
                  type="button"
                  onClick={onCreateSet}
                  className="mt-3 rounded-full bg-ink text-white px-4 py-2 text-xs font-bold cursor-pointer"
                >
                  + {t.library.newSet}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Folders Shelf */}
      <motion.section variants={bentoItem} className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-ink">{t.home.recentFolders}</h3>
          <button
            type="button"
            onClick={onNavigateLibrary}
            className="text-xs font-extrabold text-ink-muted hover:text-ink cursor-pointer"
          >
            {t.home.viewAll} →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {folders.map((folder, idx) => {
            const theme = getTheme(folder.color);
            const count = sets.filter((s) => s.folderId === folder.id).length;
            return (
              <motion.button
                key={folder.id}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * idx }}
                whileHover={{ y: -3, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigateLibrary(folder.id)}
                className="bg-surface hover:bg-canvas-soft rounded-[24px] p-4 border border-ink/8 text-left flex items-center gap-3 shadow-2xs transition-colors cursor-pointer"
              >
                <div
                  className={`w-11 h-11 rounded-2xl ${theme.bg} text-ink flex items-center justify-center shrink-0`}
                >
                  <FolderIcon icon={folder.icon || folder.emoji} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-ink truncate">{folder.name}</div>
                  <div className="text-[11px] font-semibold text-ink-muted">
                    {count} {t.library.sets}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.section>
    </motion.div>
  );
}
