import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import { TextStyle } from '@tiptap/extension-text-style';
import Underline from '@tiptap/extension-underline';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { ArrowLeft, Eye, RotateCw, Sparkles, Volume2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useRef, useState } from 'react';
import { useStepy } from '../../store/stepyContext';
import { getTheme } from '../../utils/theme';
import { speakText } from '../../utils/tts';
import { CardContentRenderer } from './CardContentRenderer';
import { MathNode } from './mathNode';
import { MathModal } from './MathModal';
import { RichToolbar } from './RichToolbar';

function useFlashcardSideEditor({ initialHtml, placeholder, onUpdate, onFocus, onUploadImage }) {
  return useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Subscript,
      Superscript,
      Image.configure({ inline: false, allowBase64: true }),
      Placeholder.configure({ placeholder }),
      MathNode,
    ],
    content: initialHtml || '',
    onFocus,
    onUpdate: ({ editor }) => {
      onUpdate(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'outline-none min-h-[120px] stepy-rich-content text-sm sm:text-base',
      },
      handlePaste: (view, event) => {
        const items = event.clipboardData?.items;
        if (!items) return false;
        for (const item of items) {
          if (item.type.startsWith('image/')) {
            const file = item.getAsFile();
            if (file) {
              event.preventDefault();
              onUploadImage(file).then((src) => {
                if (src) {
                  view.dispatch(
                    view.state.tr.replaceSelectionWith(
                      view.state.schema.nodes.image.create({ src })
                    )
                  );
                }
              });
              return true;
            }
          }
        }
        return false;
      },
      handleDrop: (view, event) => {
        const files = event.dataTransfer?.files;
        if (!files || files.length === 0) return false;
        const imageFile = Array.from(files).find((f) => f.type.startsWith('image/'));
        if (!imageFile) return false;
        event.preventDefault();
        onUploadImage(imageFile).then((src) => {
          if (src) {
            view.dispatch(
              view.state.tr.replaceSelectionWith(
                view.state.schema.nodes.image.create({ src })
              )
            );
          }
        });
        return true;
      },
    },
  });
}

export function RichCardEditor({
  initialCard = null,
  defaultSetId,
  onClose,
  onSaved,
}) {
  const { t, sets, prefs, createCard, updateCard, uploadImage } = useStepy();
  const [targetSetId, setTargetSetId] = useState(
    initialCard?.setId || defaultSetId || sets[0]?.id || ''
  );
  const [frontHtml, setFrontHtml] = useState(initialCard?.frontHtml || '');
  const [backHtml, setBackHtml] = useState(initialCard?.backHtml || '');
  const [hintHtml, setHintHtml] = useState(initialCard?.hintHtml || '');

  const [activeSide, setActiveSide] = useState('front'); // 'front' | 'back' | 'hint'
  const [darkPreview, setDarkPreview] = useState(false);
  const [sourceMode, setSourceMode] = useState(false);
  const [mathModalOpen, setMathModalOpen] = useState(false);
  const [previewFlipped, setPreviewFlipped] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageUpload = useCallback(
    async (file) => {
      setUploading(true);
      try {
        return await uploadImage(file);
      } finally {
        setUploading(false);
      }
    },
    [uploadImage]
  );

  const frontEditor = useFlashcardSideEditor({
    initialHtml: initialCard?.frontHtml || '',
    placeholder: t.editor.frontPlaceholder,
    onUpdate: setFrontHtml,
    onFocus: () => setActiveSide('front'),
    onUploadImage: handleImageUpload,
  });

  const backEditor = useFlashcardSideEditor({
    initialHtml: initialCard?.backHtml || '',
    placeholder: t.editor.backPlaceholder,
    onUpdate: setBackHtml,
    onFocus: () => setActiveSide('back'),
    onUploadImage: handleImageUpload,
  });

  const hintEditor = useFlashcardSideEditor({
    initialHtml: initialCard?.hintHtml || '',
    placeholder: t.editor.hintPlaceholder,
    onUpdate: setHintHtml,
    onFocus: () => setActiveSide('hint'),
    onUploadImage: handleImageUpload,
  });

  // Sync when toggling out of sourceMode
  const toggleSourceMode = () => {
    if (sourceMode) {
      frontEditor?.commands.setContent(frontHtml || '');
      backEditor?.commands.setContent(backHtml || '');
      hintEditor?.commands.setContent(hintHtml || '');
    }
    setSourceMode((prev) => !prev);
  };

  const effectiveSetId = targetSetId || sets[0]?.id || '';

  const activeEditor =
    activeSide === 'front' ? frontEditor : activeSide === 'back' ? backEditor : hintEditor;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !activeEditor) return;
    const src = await handleImageUpload(file);
    if (src) {
      activeEditor.chain().focus().setImage({ src }).run();
    }
    e.target.value = '';
  };

  const handleInsertMath = (latex, displayMode) => {
    if (!activeEditor) return;
    activeEditor
      .chain()
      .focus()
      .insertContent({
        type: 'mathNode',
        attrs: { latex, display: displayMode ? 'true' : 'false' },
      })
      .run();
  };

  const handleInsertCloze = () => {
    if (!activeEditor) return;
    const { from, to } = activeEditor.state.selection;
    const selectedText = activeEditor.state.doc.textBetween(from, to, ' ').trim();
    const clozeText = selectedText ? `{{${selectedText}}}` : '{{jawaban}}';
    activeEditor.chain().focus().insertContent(clozeText).run();
  };

  const saveCard = async (stayAndReset = false) => {
    if (!effectiveSetId) return;
    const cleanFront = frontHtml.trim() || '<p>...</p>';
    const cleanBack = backHtml.trim() || '<p>...</p>';

    if (initialCard) {
      await updateCard(initialCard.id, {
        setId: effectiveSetId,
        frontHtml: cleanFront,
        backHtml: cleanBack,
        hintHtml: hintHtml.trim(),
      });
      onSaved?.();
      onClose();
      return;
    }

    await createCard({
      setId: effectiveSetId,
      frontHtml: cleanFront,
      backHtml: cleanBack,
      hintHtml: hintHtml.trim(),
    });

    if (stayAndReset) {
      setFrontHtml('');
      setBackHtml('');
      setHintHtml('');
      frontEditor?.commands.setContent('');
      backEditor?.commands.setContent('');
      hintEditor?.commands.setContent('');
      setPreviewFlipped(false);
      setActiveSide('front');
      frontEditor?.commands.focus();
    } else {
      onSaved?.();
      onClose();
    }
  };

  const activeSet = sets.find((s) => s.id === effectiveSetId);
  const theme = getTheme(activeSet?.color || 'butter');

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4 sm:space-y-5"
    >
      {/* Top Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-surface rounded-[28px] p-4 sm:px-6 border border-ink/10 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-canvas-soft hover:bg-ink hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-ink">
              {initialCard ? t.editor.editTitle : t.editor.createTitle}
            </h2>
            <p className="text-xs text-ink-muted font-medium">{t.editor.dropImageHint}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
          <select
            value={effectiveSetId}
            onChange={(e) => setTargetSetId(e.target.value)}
            className="w-full sm:w-auto max-w-full rounded-full bg-canvas-soft px-4 py-2 text-xs sm:text-sm font-bold text-ink outline-none"
          >
            {sets.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>

          {!initialCard && (
            <button
              type="button"
              onClick={() => saveCard(true)}
              className="flex-1 sm:flex-initial rounded-full bg-butter text-ink px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-extrabold hover:brightness-95 transition-all cursor-pointer truncate"
            >
              {t.editor.saveAndNext}
            </button>
          )}

          <button
            type="button"
            onClick={() => saveCard(false)}
            className="flex-1 sm:flex-initial rounded-full bg-ink text-white px-4 sm:px-5 py-2 text-xs sm:text-sm font-extrabold hover:opacity-90 transition-opacity cursor-pointer truncate"
          >
            {t.editor.saveCard}
          </button>
        </div>
      </div>

      {/* Shared Image 6 Rich Formatting Toolbar */}
      <div className="sticky top-[82px] z-20">
        <RichToolbar
          editor={activeEditor}
          darkPreview={darkPreview}
          onToggleDarkPreview={() => setDarkPreview((v) => !v)}
          sourceMode={sourceMode}
          onToggleSourceMode={toggleSourceMode}
          onOpenMath={() => setMathModalOpen(true)}
          onUploadImageClick={() => fileInputRef.current?.click()}
          onInsertCloze={handleInsertCloze}
          t={t}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* Split Workspace: Editor (Left) + Live 3D Card Preview (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-4">
          {/* Front Side Box */}
          <EditorSideBox
            label={t.editor.frontLabel}
            badge="1"
            badgeColor="bg-butter"
            active={activeSide === 'front'}
            darkPreview={darkPreview}
            sourceMode={sourceMode}
            htmlValue={frontHtml}
            onHtmlChange={setFrontHtml}
            editor={frontEditor}
            onActivate={() => setActiveSide('front')}
            onSpeak={() => speakText(frontHtml, prefs.ttsLang)}
            t={t}
            uploading={uploading && activeSide === 'front'}
          />

          {/* Back Side Box */}
          <EditorSideBox
            label={t.editor.backLabel}
            badge="2"
            badgeColor="bg-lavender"
            active={activeSide === 'back'}
            darkPreview={darkPreview}
            sourceMode={sourceMode}
            htmlValue={backHtml}
            onHtmlChange={setBackHtml}
            editor={backEditor}
            onActivate={() => setActiveSide('back')}
            onSpeak={() => speakText(backHtml, prefs.ttsLang)}
            t={t}
            uploading={uploading && activeSide === 'back'}
          />

          {/* Optional Hint Box */}
          <EditorSideBox
            label={t.editor.hintLabel}
            badge="?"
            badgeColor="bg-mint"
            active={activeSide === 'hint'}
            darkPreview={darkPreview}
            sourceMode={sourceMode}
            htmlValue={hintHtml}
            onHtmlChange={setHintHtml}
            editor={hintEditor}
            onActivate={() => setActiveSide('hint')}
            onSpeak={() => speakText(hintHtml, prefs.ttsLang)}
            t={t}
            compact
            uploading={uploading && activeSide === 'hint'}
          />
        </div>

        {/* Live 3D Flippable Preview */}
        <div className="lg:col-span-5 lg:sticky lg:top-36 space-y-3">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-ink-muted">
              <Eye className="w-3.5 h-3.5" />
              <span>{t.editor.livePreview}</span>
            </div>
            <button
              type="button"
              onClick={() => setPreviewFlipped((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-ink/10 px-3 py-1 text-xs font-bold text-ink hover:bg-canvas-soft cursor-pointer"
            >
              <RotateCw className="w-3 h-3" />
              <span>{previewFlipped ? t.setDetail.back : t.setDetail.front}</span>
            </button>
          </div>

          <div
            onClick={() => setPreviewFlipped((v) => !v)}
            className="perspective-1200 cursor-pointer select-none"
          >
            <motion.div
              animate={{ rotateY: previewFlipped ? 180 : 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              className="relative preserve-3d min-h-[300px] sm:min-h-[340px]"
            >
              {/* Preview Front */}
              <div
                className={`absolute inset-0 backface-hidden rounded-[32px] p-6 border border-ink/10 shadow-lg flex flex-col justify-between overflow-y-auto ${
                  darkPreview ? 'bg-[#141416] text-white' : `${theme.softBg} text-ink`
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-ink text-white">
                    {t.setDetail.front}
                  </span>
                  <Sparkles className="w-4 h-4 opacity-50" />
                </div>
                <div className="my-auto py-4 text-center">
                  <CardContentRenderer
                    html={frontHtml || `<p class="opacity-45">${t.editor.frontPlaceholder}</p>`}
                    darkSurface={darkPreview}
                  />
                </div>
                <div className="text-center text-[11px] font-semibold opacity-55">
                  {t.editor.tapToFlip}
                </div>
              </div>

              {/* Preview Back */}
              <div
                className={`absolute inset-0 backface-hidden rotate-y-180 rounded-[32px] p-6 border border-ink/10 shadow-lg flex flex-col justify-between overflow-y-auto ${
                  darkPreview ? 'bg-[#1E1E24] text-white' : 'bg-surface text-ink'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-lavender text-ink">
                    {t.setDetail.back}
                  </span>
                  <Sparkles className="w-4 h-4 opacity-50" />
                </div>
                <div className="my-auto py-4 text-center">
                  <CardContentRenderer
                    html={backHtml || `<p class="opacity-45">${t.editor.backPlaceholder}</p>`}
                    revealAllCloze
                    darkSurface={darkPreview}
                  />
                </div>
                <div className="text-center text-[11px] font-semibold opacity-55">
                  {t.editor.tapToFlip}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <MathModal
        open={mathModalOpen}
        onClose={() => setMathModalOpen(false)}
        onInsert={handleInsertMath}
      />
    </motion.div>
  );
}

function EditorSideBox({
  label,
  badge,
  badgeColor,
  active,
  darkPreview,
  sourceMode,
  htmlValue,
  onHtmlChange,
  editor,
  onActivate,
  onSpeak,
  t,
  compact = false,
  uploading = false,
}) {
  return (
    <div
      onClick={onActivate}
      className={`rounded-3xl p-4 border transition-all ${
        darkPreview ? 'bg-[#17171A] text-white dark-card-surface' : 'bg-surface text-ink'
      } ${active ? 'border-ink ring-2 ring-ink/15 shadow-sm' : 'border-ink/10 shadow-2xs'}`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`w-7 h-7 rounded-full ${badgeColor} text-ink text-xs font-extrabold flex items-center justify-center`}
          >
            {badge}
          </span>
          <span className="text-sm font-extrabold">{label}</span>
          {uploading && (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-butter text-ink animate-pulse">
              Uploading...
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSpeak();
          }}
          className="inline-flex items-center gap-1 rounded-full bg-canvas-soft text-ink px-2.5 py-1 text-[11px] font-bold hover:bg-butter transition-colors cursor-pointer"
          title={t.editor.readAloud}
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t.editor.readAloud}</span>
        </button>
      </div>

      {sourceMode ? (
        <textarea
          rows={compact ? 3 : 5}
          value={htmlValue}
          onChange={(e) => onHtmlChange(e.target.value)}
          className="w-full rounded-2xl bg-ink text-butter font-mono text-xs p-3 outline-none"
        />
      ) : (
        <div className={compact ? 'min-h-[60px]' : 'min-h-[120px]'}>
          <EditorContent editor={editor} />
        </div>
      )}
    </div>
  );
}
