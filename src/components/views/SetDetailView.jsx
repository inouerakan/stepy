import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  Keyboard,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useStepy } from '../../store/stepyContext';
import { getTheme } from '../../utils/theme';
import { speakText } from '../../utils/tts';
import { CardContentRenderer } from '../editor/CardContentRenderer';
import { FolderIcon } from '../ui/FolderIcon';
import { ImageLightbox } from '../ui/Modals';
import { ProgressRing } from '../ui/PastelDecorations';

export function SetDetailView({ setId, onBack, onAddCard, onEditCard, onStartStudy, onImportCards }) {
  const { t, sets, cards, folders, prefs, deleteCard } = useStepy();
  const [zoomSrc, setZoomSrc] = useState(null);

  const setObj = sets.find((s) => s.id === setId);
  if (!setObj) {
    return (
      <div className="bg-surface rounded-[28px] p-8 text-center">
        <button
          type="button"
          onClick={onBack}
          className="rounded-full bg-ink text-white px-5 py-2.5 text-sm font-bold cursor-pointer"
        >
          {t.setDetail.backToLibrary}
        </button>
      </div>
    );
  }

  const theme = getTheme(setObj.color);
  const folder = folders.find((f) => f.id === setObj.folderId);
  const setCards = cards.filter((c) => c.setId === setObj.id);
  const masteredCount = setCards.filter((c) => c.status === 'mastered').length;
  const masteryPct = setCards.length ? Math.round((masteredCount / setCards.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Top Hero Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`${theme.bg} rounded-[32px] p-5 sm:p-7 border border-ink/10 shadow-xs space-y-5`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-full bg-white/75 hover:bg-white px-4 py-2 text-xs font-extrabold text-ink transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t.setDetail.backToLibrary}</span>
          </button>

          <div className="flex items-center gap-2">
            {folder && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ink/10 text-xs font-bold text-ink">
                <FolderIcon icon={folder.icon || folder.emoji} className="w-3.5 h-3.5" />
                <span>{folder.name}</span>
              </span>
            )}
            <span className="px-3 py-1 rounded-full bg-white/70 text-xs font-extrabold text-ink">
              {setObj.difficultyTag || 'Study'}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ink leading-tight">
              {setObj.title}
            </h2>
            {setObj.description && (
              <p className="text-xs sm:text-sm font-medium text-ink/80">{setObj.description}</p>
            )}
          </div>

          <div className="bg-white/65 rounded-[24px] p-3 self-start sm:self-center">
            <ProgressRing
              progress={masteryPct}
              size={78}
              strokeWidth={7}
              label={`${masteryPct}%`}
              sublabel={`${masteredCount}/${setCards.length}`}
            />
          </div>
        </div>

        {/* Action Pills */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2 sm:gap-2.5 pt-1">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            disabled={setCards.length === 0}
            onClick={() => onStartStudy(setObj.id, 'flip')}
            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 rounded-full bg-ink text-white px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-extrabold shadow-md disabled:opacity-40 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current shrink-0" />
            <span className="truncate">{t.setDetail.studyFlip}</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            disabled={setCards.length < 2}
            onClick={() => onStartStudy(setObj.id, 'quiz')}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-lime text-ink px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-extrabold border border-ink/10 disabled:opacity-40 cursor-pointer min-w-0"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="truncate">{t.setDetail.yesNoQuiz}</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            disabled={setCards.length === 0}
            onClick={() => onStartStudy(setObj.id, 'recall')}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white/85 text-ink px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-extrabold border border-ink/10 disabled:opacity-40 cursor-pointer min-w-0"
          >
            <Keyboard className="w-4 h-4 shrink-0" />
            <span className="truncate">{t.setDetail.typingRecall}</span>
          </motion.button>

          <div className="col-span-2 sm:col-span-1 sm:ml-auto grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onImportCards(setObj.id)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white/85 text-ink px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-extrabold border border-ink/10 cursor-pointer min-w-0"
            >
              <Upload className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.importSet.buttonCards}</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onAddCard(setObj.id)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-blossom text-ink px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-extrabold border border-ink/10 cursor-pointer min-w-0"
            >
              <Plus className="w-4 h-4 stroke-[2.5] shrink-0" />
              <span className="truncate">{t.setDetail.addCard}</span>
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Cards List */}
      {setCards.length === 0 ? (
        <div className="bg-surface rounded-[30px] p-10 text-center border border-ink/10">
          <Sparkles className="w-8 h-8 mx-auto text-ink-muted mb-2" />
          <h3 className="text-lg font-extrabold text-ink">{t.setDetail.noCards}</h3>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">{t.setDetail.noCardsHint}</p>
          <button
            type="button"
            onClick={() => onAddCard(setObj.id)}
            className="mt-4 rounded-full bg-ink text-white px-5 py-2.5 text-xs sm:text-sm font-extrabold cursor-pointer"
          >
            + {t.setDetail.addCard}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {setCards.map((card, index) => {
            const statusConfig =
              card.status === 'mastered'
                ? { label: t.setDetail.statusMastered, cls: 'bg-lime text-ink' }
                : card.status === 'learning'
                ? { label: t.setDetail.statusLearning, cls: 'bg-butter text-ink' }
                : { label: t.setDetail.statusNew, cls: 'bg-lavender-soft text-ink' };

            return (
              <motion.div
                key={card.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(0.25, index * 0.035) }}
                whileHover={{ y: -3 }}
                className="bg-surface rounded-[28px] p-5 border border-ink/10 shadow-2xs flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-canvas-soft text-xs font-extrabold text-ink flex items-center justify-center">
                      {index + 1}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${statusConfig.cls}`}>
                      {statusConfig.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => speakText(`${card.frontHtml} ... ${card.backHtml}`, prefs.ttsLang)}
                      className="w-8 h-8 rounded-full bg-canvas-soft hover:bg-butter flex items-center justify-center text-ink cursor-pointer"
                      title={t.study.ttsSpeak}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditCard(card)}
                      className="w-8 h-8 rounded-full bg-canvas-soft hover:bg-ink hover:text-white flex items-center justify-center text-ink transition-colors cursor-pointer"
                      title={t.setDetail.editCard}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCard(card.id)}
                      className="w-8 h-8 rounded-full bg-canvas-soft hover:bg-rose text-ink flex items-center justify-center transition-colors cursor-pointer"
                      title={t.setDetail.deleteCard}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="rounded-2xl bg-canvas p-3.5 border border-ink/5">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-ink-muted mb-1">
                      {t.setDetail.front}
                    </div>
                    <CardContentRenderer
                      html={card.frontHtml}
                      onImageClick={setZoomSrc}
                      className="text-sm"
                    />
                  </div>

                  <div className="rounded-2xl bg-canvas-soft/60 p-3.5 border border-ink/5">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-ink-muted mb-1">
                      {t.setDetail.back}
                    </div>
                    <CardContentRenderer
                      html={card.backHtml}
                      revealAllCloze
                      onImageClick={setZoomSrc}
                      className="text-sm"
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <ImageLightbox src={zoomSrc} onClose={() => setZoomSrc(null)} />
    </div>
  );
}
