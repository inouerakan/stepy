import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  Eye,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useStepy } from '../../store/stepyContext';
import { getTheme } from '../../utils/theme';
import { speakText, stripHtmlToSpeechText } from '../../utils/tts';
import { CardContentRenderer } from '../editor/CardContentRenderer';
import { ImageLightbox } from '../ui/Modals';
import { ScallopBadge, StudyMoodSticker } from '../ui/PastelDecorations';

function shuffleCards(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function StudyView({ setId, initialMode = 'flip', onSelectSet, onBackToSet }) {
  const { t, sets, cards } = useStepy();
  const [modeState, setModeState] = useState({ forProp: initialMode, value: initialMode });
  const mode = modeState.forProp === initialMode ? modeState.value : initialMode;

  const [sessionSeed, setSessionSeed] = useState(0);
  const [shouldShuffle, setShouldShuffle] = useState(false);

  const activeSet = sets.find((s) => s.id === setId);
  const setCards = useMemo(() => cards.filter((c) => c.setId === setId), [cards, setId]);

  if (!activeSet) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-extrabold text-ink">{t.study.chooseSet}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sets.map((s) => {
            const theme = getTheme(s.color);
            const count = cards.filter((c) => c.setId === s.id).length;
            return (
              <motion.button
                key={s.id}
                type="button"
                whileHover={{ y: -3 }}
                onClick={() => onSelectSet(s.id)}
                className={`${theme.bg} rounded-[28px] p-5 text-left border border-ink/10 shadow-2xs cursor-pointer`}
              >
                <span className="px-3 py-1 rounded-full bg-white/60 text-[11px] font-extrabold text-ink">
                  {count} {t.home.cardsLabel}
                </span>
                <h3 className="text-lg font-extrabold text-ink mt-3">{s.title}</h3>
                {s.description && (
                  <p className="text-xs text-ink/75 mt-1 line-clamp-2">{s.description}</p>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <StudySession
      key={`${setId}-${mode}-${sessionSeed}`}
      activeSet={activeSet}
      setCards={setCards}
      initialQueue={shouldShuffle ? shuffleCards(setCards) : setCards}
      mode={mode}
      onChangeMode={(nextMode) => {
        setModeState({ forProp: initialMode, value: nextMode });
        setShouldShuffle(false);
        setSessionSeed((s) => s + 1);
      }}
      onRestart={(shuffleFlag) => {
        setShouldShuffle(shuffleFlag);
        setSessionSeed((s) => s + 1);
      }}
      onBackToSet={onBackToSet}
    />
  );
}

function StudySession({
  activeSet,
  setCards,
  initialQueue,
  mode,
  onChangeMode,
  onRestart,
  onBackToSet,
}) {
  const { t, prefs, rateCard, logQuizResult } = useStepy();
  const [queue] = useState(initialQueue);
  const [swapSides, setSwapSides] = useState(false);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [zoomSrc, setZoomSrc] = useState(null);

  const [typedAnswer, setTypedAnswer] = useState('');
  const [recallRevealed, setRecallRevealed] = useState(false);

  const [quizFeedback, setQuizFeedback] = useState(null);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });

  const currentCard = queue[index];

  const handleRate = useCallback(
    async (rating) => {
      if (!currentCard) return;
      await rateCard(currentCard.id, rating);
      setFlipped(false);
      setShowHint(false);
      setTypedAnswer('');
      setRecallRevealed(false);
      if (index + 1 >= queue.length) {
        setCompleted(true);
      } else {
        setIndex((i) => i + 1);
      }
    },
    [currentCard, index, queue.length, rateCard]
  );

  useEffect(() => {
    if (mode !== 'flip' || completed || !currentCard) return undefined;
    const onKey = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((v) => !v);
      } else if (flipped && e.key === '1') {
        handleRate('again');
      } else if (flipped && e.key === '2') {
        handleRate('hard');
      } else if (flipped && e.key === '3') {
        handleRate('good');
      } else if (flipped && e.key === '4') {
        handleRate('easy');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, completed, currentCard, flipped, handleRate]);

  const quizCandidate = useMemo(() => {
    if (!currentCard || setCards.length < 2) return null;
    const shouldMatch = index % 2 === 0;
    if (shouldMatch) {
      return { card: currentCard, isMatch: true };
    }
    const others = setCards.filter((c) => c.id !== currentCard.id);
    const distractor = others[(index * 3 + 1) % others.length] || currentCard;
    return { card: distractor, isMatch: distractor.id === currentCard.id };
  }, [currentCard, index, setCards]);

  const handleQuizAnswer = async (saidYes) => {
    if (!quizCandidate || quizFeedback) return;
    const ok = saidYes === quizCandidate.isMatch;
    setQuizFeedback(ok ? 'correct' : 'wrong');
    setQuizScore((prev) => ({
      correct: prev.correct + (ok ? 1 : 0),
      total: prev.total + 1,
    }));
    await logQuizResult(ok);
    setTimeout(() => {
      setQuizFeedback(null);
      if (index + 1 >= queue.length) {
        setCompleted(true);
      } else {
        setIndex((i) => i + 1);
      }
    }, 900);
  };

  const theme = getTheme(activeSet.color);
  const progressPct = queue.length
    ? Math.round(((completed ? queue.length : index) / queue.length) * 100)
    : 0;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 bg-surface rounded-[26px] p-3.5 sm:px-5 border border-ink/10 shadow-2xs">
        <div className="flex items-center gap-2.5 min-w-0 flex-1 sm:flex-initial">
          <button
            type="button"
            onClick={() => onBackToSet(activeSet.id)}
            className="w-9 h-9 rounded-full bg-canvas-soft hover:bg-ink hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-extrabold text-ink truncate">
              {activeSet.title}
            </h2>
            <div className="text-[11px] font-bold text-ink-muted">
              {completed ? queue.length : Math.min(index + 1, queue.length)} / {queue.length}
            </div>
          </div>
        </div>

        {/* Mode Switcher Pills */}
        <div className="order-3 sm:order-none w-full sm:w-auto grid grid-cols-3 sm:flex items-center gap-1 bg-canvas-soft p-1 rounded-full">
          {[
            { id: 'flip', label: t.study.flipMode },
            { id: 'quiz', label: t.study.quizMode, disabled: setCards.length < 2 },
            { id: 'recall', label: t.study.recallMode },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              disabled={m.disabled}
              onClick={() => onChangeMode(m.id)}
              className={`px-2 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-extrabold transition-colors disabled:opacity-40 cursor-pointer truncate ${
                mode === m.id ? 'bg-ink text-white' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setSwapSides((v) => !v)}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              swapSides ? 'bg-butter text-ink' : 'bg-canvas-soft text-ink'
            }`}
            title={t.study.swapSides}
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onRestart(true)}
            className="w-9 h-9 rounded-full bg-canvas-soft hover:bg-butter text-ink flex items-center justify-center transition-colors cursor-pointer"
            title={t.study.shuffle}
          >
            <Shuffle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Animated Progress Bar */}
      <div className="h-2.5 bg-surface rounded-full overflow-hidden border border-ink/8">
        <motion.div
          className="h-full bg-ink rounded-full"
          animate={{ width: `${progressPct}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        />
      </div>

      {completed || !currentCard ? (
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-butter rounded-[36px] p-8 sm:p-10 text-center border border-ink/10 shadow-md space-y-4"
        >
          <div className="flex items-center justify-center gap-3">
            <ScallopBadge color="#F6BBE0" size={64}>
              <Sparkles className="w-6 h-6" />
            </ScallopBadge>
            <StudyMoodSticker mood="happy" size={56} />
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-ink">{t.study.sessionComplete}</h3>
          <p className="text-sm font-medium text-ink/80 max-w-md mx-auto">
            {t.study.sessionCompleteDesc}
          </p>
          {mode === 'quiz' && quizScore.total > 0 && (
            <div className="inline-block rounded-full bg-white/75 px-4 py-1.5 text-sm font-extrabold text-ink">
              Score: {quizScore.correct} / {quizScore.total}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onRestart(false)}
              className="inline-flex items-center gap-2 rounded-full bg-ink text-white px-5 py-3 text-sm font-extrabold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.study.studyAgain}</span>
            </button>
            <button
              type="button"
              onClick={() => onBackToSet(activeSet.id)}
              className="inline-flex items-center gap-2 rounded-full bg-surface text-ink px-5 py-3 text-sm font-extrabold border border-ink/10 cursor-pointer"
            >
              <span>{t.study.backToSet}</span>
            </button>
          </div>
        </motion.div>
      ) : mode === 'flip' ? (
        <div className="space-y-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${currentCard.id}-${swapSides ? 'swapped' : 'norm'}`}
              initial={{ opacity: 0, x: 30, scale: 0.97 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -30, scale: 0.97 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.35}
              onDragEnd={(_, info) => {
                if (info.offset.x > 110) handleRate('good');
                else if (info.offset.x < -110) handleRate('again');
              }}
              onClick={() => setFlipped((v) => !v)}
              className="perspective-1200 cursor-pointer select-none"
            >
              <motion.div
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ type: 'spring', stiffness: 250, damping: 24 }}
                className="relative preserve-3d min-h-[340px] sm:min-h-[390px]"
              >
                <div
                  className={`absolute inset-0 backface-hidden ${theme.softBg} rounded-[34px] p-6 sm:p-8 border border-ink/10 shadow-lg flex flex-col justify-between overflow-y-auto`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-ink text-white text-xs font-extrabold">
                      {swapSides ? t.setDetail.back : t.setDetail.front}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {currentCard.hintHtml && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowHint((v) => !v);
                          }}
                          className="w-9 h-9 rounded-full bg-white/80 hover:bg-butter text-ink flex items-center justify-center cursor-pointer"
                          title={t.setDetail.hint}
                        >
                          <Lightbulb className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakText(
                            swapSides ? currentCard.backHtml : currentCard.frontHtml,
                            prefs.ttsLang
                          );
                        }}
                        className="w-9 h-9 rounded-full bg-white/80 hover:bg-butter text-ink flex items-center justify-center cursor-pointer"
                        title={t.study.ttsSpeak}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="my-auto py-4 text-center space-y-3">
                    <CardContentRenderer
                      html={swapSides ? currentCard.backHtml : currentCard.frontHtml}
                      onImageClick={setZoomSrc}
                      className="text-base sm:text-xl font-semibold"
                    />
                    {showHint && currentCard.hintHtml && (
                      <div className="rounded-2xl bg-white/80 p-3 text-xs font-semibold text-ink border border-ink/10 max-w-md mx-auto">
                        <CardContentRenderer html={currentCard.hintHtml} />
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-bold text-ink-muted">
                    <span>{t.study.clozeTip}</span>
                    <span>{t.study.tapReveal}</span>
                  </div>
                </div>

                <div className="absolute inset-0 backface-hidden rotate-y-180 bg-surface rounded-[34px] p-6 sm:p-8 border border-ink/10 shadow-lg flex flex-col justify-between overflow-y-auto">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-lavender text-ink text-xs font-extrabold">
                      {swapSides ? t.setDetail.front : t.setDetail.back}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakText(
                          swapSides ? currentCard.frontHtml : currentCard.backHtml,
                          prefs.ttsLang
                        );
                      }}
                      className="w-9 h-9 rounded-full bg-canvas-soft hover:bg-butter text-ink flex items-center justify-center cursor-pointer"
                      title={t.study.ttsSpeak}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="my-auto py-4 text-center">
                    <CardContentRenderer
                      html={swapSides ? currentCard.frontHtml : currentCard.backHtml}
                      revealAllCloze
                      onImageClick={setZoomSrc}
                      className="text-base sm:text-lg"
                    />
                  </div>

                  <div className="text-center text-[11px] font-bold text-ink-muted">
                    {t.study.zoomImage}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </AnimatePresence>

          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {[
              { id: 'again', label: t.study.again, bg: 'bg-blossom', keyHint: '1' },
              { id: 'hard', label: t.study.hard, bg: 'bg-peach', keyHint: '2' },
              { id: 'good', label: t.study.good, bg: 'bg-butter', keyHint: '3' },
              { id: 'easy', label: t.study.easy, bg: 'bg-lime', keyHint: '4' },
            ].map((btn) => (
              <motion.button
                key={btn.id}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleRate(btn.id)}
                className={`${btn.bg} rounded-2xl py-3 px-2 text-ink font-extrabold text-xs sm:text-sm border border-ink/10 shadow-2xs flex flex-col items-center cursor-pointer`}
              >
                <span>{btn.label}</span>
                <span className="text-[10px] opacity-55 hidden sm:inline">[{btn.keyHint}]</span>
              </motion.button>
            ))}
          </div>
        </div>
      ) : mode === 'quiz' && quizCandidate ? (
        <motion.div
          key={currentCard.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-lime rounded-[34px] p-6 sm:p-8 border border-ink/10 shadow-md space-y-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-ink">
              {t.home.quickQuizTitle}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/70 text-xs font-extrabold text-ink">
              {quizScore.correct}/{quizScore.total}
            </span>
          </div>

          <div className="bg-surface rounded-[26px] p-5 border border-ink/10 space-y-4">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-ink-muted mb-1">
                {t.setDetail.front}
              </div>
              <CardContentRenderer html={currentCard.frontHtml} onImageClick={setZoomSrc} />
            </div>
            <div className="h-px bg-ink/10" />
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-ink-muted mb-1">
                {t.setDetail.back}
              </div>
              <CardContentRenderer
                html={quizCandidate.card.backHtml}
                revealAllCloze
                onImageClick={setZoomSrc}
              />
            </div>
          </div>

          {quizFeedback ? (
            <div
              className={`rounded-full py-3.5 text-center font-extrabold text-sm flex items-center justify-center gap-2 ${
                quizFeedback === 'correct' ? 'bg-ink text-lime' : 'bg-ink text-blossom'
              }`}
            >
              {quizFeedback === 'correct' ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
              <span>{quizFeedback === 'correct' ? t.home.correct : t.home.wrong}</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => handleQuizAnswer(true)}
                className="rounded-full bg-ink text-white py-3.5 text-sm font-extrabold cursor-pointer"
              >
                {t.home.yes}
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => handleQuizAnswer(false)}
                className="rounded-full bg-ink text-white py-3.5 text-sm font-extrabold cursor-pointer"
              >
                {t.home.no}
              </motion.button>
            </div>
          )}
        </motion.div>
      ) : (
        <motion.div
          key={currentCard.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-surface rounded-[34px] p-6 sm:p-8 border border-ink/10 shadow-md space-y-5"
        >
          <div className={`${theme.softBg} rounded-[26px] p-5 border border-ink/8`}>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-ink-muted mb-2">
              {t.setDetail.front}
            </div>
            <CardContentRenderer html={currentCard.frontHtml} onImageClick={setZoomSrc} />
          </div>

          <div className="space-y-2">
            <input
              type="text"
              value={typedAnswer}
              onChange={(e) => setTypedAnswer(e.target.value)}
              placeholder={t.study.typePlaceholder}
              className="w-full rounded-2xl bg-canvas-soft px-4 py-3.5 text-sm font-semibold text-ink outline-none ring-2 ring-transparent focus:ring-ink/25"
            />
            {!recallRevealed ? (
              <button
                type="button"
                onClick={() => setRecallRevealed(true)}
                className="w-full rounded-full bg-ink text-white py-3 text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>{t.study.revealAnswer}</span>
              </button>
            ) : (
              <div className="space-y-4 pt-2">
                <div className="rounded-[24px] bg-lavender-soft/45 p-5 border border-ink/10">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-ink-muted mb-1">
                    {t.setDetail.back}
                  </div>
                  <CardContentRenderer
                    html={currentCard.backHtml}
                    revealAllCloze
                    onImageClick={setZoomSrc}
                  />
                  {typedAnswer.trim() && (
                    <div className="mt-3 pt-2 border-t border-ink/10 text-xs font-bold text-ink-muted">
                      Your answer: <span className="text-ink">{typedAnswer}</span>
                      {' — '}
                      <span className="opacity-75">
                        ({stripHtmlToSpeechText(currentCard.backHtml).slice(0, 60)})
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleRate('again')}
                    className="rounded-full bg-blossom text-ink py-3 text-sm font-extrabold cursor-pointer"
                  >
                    {t.study.again}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('good')}
                    className="rounded-full bg-lime text-ink py-3 text-sm font-extrabold cursor-pointer"
                  >
                    {t.study.good}
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}

      <ImageLightbox src={zoomSrc} onClose={() => setZoomSrc(null)} />
    </div>
  );
}
