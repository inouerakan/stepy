import { Check, Copy, Download, FileCode2, Sparkles, Upload } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import { useStepy } from '../../store/stepyContext';
import {
  buildAiPrompt,
  EXAMPLE_CSV_TEMPLATE,
  EXAMPLE_JSON_TEMPLATE,
  parseImportInput,
} from '../../utils/importHelper';
import { PASTEL_LIST } from '../../utils/theme';
import { CardContentRenderer } from '../editor/CardContentRenderer';
import { ModalShell } from './Modals';

function ImportSetForm({ defaultMode, defaultSetId, defaultFolderId, onClose, onImported }) {
  const { t, folders, sets, prefs, importFlashcardSet } = useStepy();
  const [format, setFormat] = useState('json'); // 'json' | 'csv'
  const [targetMode, setTargetMode] = useState(
    defaultMode === 'existing' && sets.length > 0 ? 'existing' : 'new'
  );
  const [existingSetId, setExistingSetId] = useState(defaultSetId || sets[0]?.id || '');

  const [rawText, setRawText] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [customFolderId, setCustomFolderId] = useState(defaultFolderId || '');
  const [customColor, setCustomColor] = useState('sky');
  const [copiedType, setCopiedType] = useState(''); // 'example' | 'prompt' | ''
  const [importing, setImporting] = useState(false);

  const fileRef = useRef(null);

  const exampleText = format === 'csv' ? EXAMPLE_CSV_TEMPLATE : EXAMPLE_JSON_TEMPLATE;

  const parsed = useMemo(() => {
    if (!rawText.trim()) return { ok: false, error: 'empty', cards: [], meta: {} };
    return parseImportInput(rawText, 'auto');
  }, [rawText]);

  const resolvedTitle = customTitle.trim() || parsed.meta.title || 'Imported Flashcard Set';
  const resolvedColor =
    PASTEL_LIST.some((p) => p.id === parsed.meta.color) && customColor === 'sky' && !customTitle
      ? parsed.meta.color
      : customColor;

  const handleCopy = async (kind) => {
    const text =
      kind === 'prompt' ? buildAiPrompt(format, prefs.language) : exampleText;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(kind);
      setTimeout(() => setCopiedType(''), 2000);
    } catch {
      // Fallback textarea copy
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedType(kind);
      setTimeout(() => setCopiedType(''), 2000);
    }
  };

  const handleDownloadTemplate = () => {
    const ext = format === 'csv' ? 'csv' : 'json';
    const mime = format === 'csv' ? 'text/csv;charset=utf-8' : 'application/json;charset=utf-8';
    const blob = new Blob([exampleText], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stepy-template.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setRawText(text);
    if (file.name.toLowerCase().endsWith('.csv')) setFormat('csv');
    else if (file.name.toLowerCase().endsWith('.json')) setFormat('json');
    e.target.value = '';
  };

  const handleImportSubmit = async (e) => {
    e.preventDefault();
    if (!parsed.ok || importing) return;
    setImporting(true);
    try {
      const result = await importFlashcardSet({
        mode: targetMode,
        targetSetId: existingSetId,
        newSetMeta: {
          title: resolvedTitle,
          description: parsed.meta.description || '',
          difficultyTag: parsed.meta.difficultyTag || 'Imported',
          color: resolvedColor,
          folderId: customFolderId || null,
        },
        parsedCards: parsed.cards,
      });
      if (result?.set?.id) {
        onImported?.(result.set.id);
      }
      onClose();
    } finally {
      setImporting(false);
    }
  };

  return (
    <form onSubmit={handleImportSubmit} className="space-y-5">
      {/* Step 1: Example & AI Prompt Helper */}
      <div className="rounded-3xl bg-canvas p-3.5 sm:p-4 border border-ink/10 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-extrabold text-ink">{t.importSet.stepExample}</h4>
            <p className="text-xs text-ink-muted mt-0.5">{t.importSet.stepExampleDesc}</p>
          </div>

          <div className="flex items-center gap-1 bg-surface p-1 rounded-full border border-ink/10">
            {['json', 'csv'].map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormat(fmt)}
                className={`relative px-3 py-1 rounded-full text-xs font-extrabold uppercase transition-colors cursor-pointer ${
                  format === fmt ? 'text-white' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {format === fmt && (
                  <motion.div
                    layoutId="import-format-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 bg-ink rounded-full"
                  />
                )}
                <span className="relative z-10">{fmt}</span>
              </button>
            ))}
          </div>
        </div>

        <pre className="rounded-2xl bg-[#141416] text-[#F7F5EE] font-mono text-[11px] leading-relaxed p-3 sm:p-3.5 max-h-44 w-full max-w-full overflow-auto">
          <code>{exampleText}</code>
        </pre>

        <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2">
          <div className="contents sm:flex sm:items-center sm:gap-2">
            <button
              type="button"
              onClick={() => handleCopy('example')}
              className="w-full sm:w-auto min-w-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-surface border border-ink/10 px-2.5 sm:px-3.5 py-2 sm:py-1.5 text-[11px] sm:text-xs font-bold text-ink hover:bg-butter transition-colors cursor-pointer"
            >
              {copiedType === 'example' ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
              <span className="truncate">{copiedType === 'example' ? t.importSet.copied : t.importSet.copyExample}</span>
            </button>

            <button
              type="button"
              onClick={() => handleCopy('prompt')}
              className="w-full sm:w-auto min-w-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-lavender px-2.5 sm:px-3.5 py-2 sm:py-1.5 text-[11px] sm:text-xs font-extrabold text-ink hover:brightness-95 transition-all cursor-pointer"
            >
              {copiedType === 'prompt' ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Sparkles className="w-3.5 h-3.5 shrink-0" />}
              <span className="truncate">{copiedType === 'prompt' ? t.importSet.copied : t.importSet.copyAiPrompt}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="w-full sm:w-auto min-w-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-surface border border-ink/10 px-2.5 sm:px-3.5 py-2 sm:py-1.5 text-[11px] sm:text-xs font-bold text-ink hover:bg-canvas-soft transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.importSet.downloadTemplate}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setRawText(exampleText)}
            className="w-full sm:w-auto min-w-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-lime px-2.5 sm:px-3.5 py-2 sm:py-1.5 text-[11px] sm:text-xs font-extrabold text-ink hover:brightness-95 transition-all cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t.importSet.loadExample}</span>
          </button>
        </div>
      </div>

      {/* Step 2: Target & Paste / Upload */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-extrabold text-ink">{t.importSet.stepPaste}</h4>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full bg-butter text-ink px-3.5 py-1.5 text-xs font-extrabold hover:brightness-95 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{t.importSet.uploadFile}</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".json,.csv,application/json,text/csv"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>
        </div>

        {/* Target Switcher: New Set vs Existing Set */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTargetMode('new')}
            className={`w-full sm:w-auto px-3.5 py-2 sm:py-1.5 rounded-full text-xs font-extrabold transition-colors cursor-pointer truncate ${
              targetMode === 'new' ? 'bg-ink text-white' : 'bg-canvas-soft text-ink'
            }`}
          >
            {t.importSet.targetModeNew}
          </button>
          {sets.length > 0 && (
            <button
              type="button"
              onClick={() => setTargetMode('existing')}
              className={`w-full sm:w-auto px-3.5 py-2 sm:py-1.5 rounded-full text-xs font-extrabold transition-colors cursor-pointer truncate ${
                targetMode === 'existing' ? 'bg-ink text-white' : 'bg-canvas-soft text-ink'
              }`}
            >
              {t.importSet.targetModeExisting}
            </button>
          )}
        </div>

        {targetMode === 'new' ? (
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center bg-canvas-soft/60 p-3 rounded-2xl">
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder={parsed.meta.title || t.modals.setTitle}
              className="sm:col-span-5 rounded-xl bg-surface px-3 py-2 text-xs font-bold text-ink outline-none border border-ink/8"
            />
            <select
              value={customFolderId}
              onChange={(e) => setCustomFolderId(e.target.value)}
              className="sm:col-span-4 rounded-xl bg-surface px-3 py-2 text-xs font-bold text-ink outline-none border border-ink/8"
            >
              <option value="">{t.library.uncategorized}</option>
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
            <div className="sm:col-span-3 flex items-center justify-end gap-1.5">
              {PASTEL_LIST.slice(0, 6).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setCustomColor(p.id)}
                  className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                    resolvedColor === p.id ? 'border-ink scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: p.hex }}
                  title={p.label}
                />
              ))}
            </div>
          </div>
        ) : (
          <select
            value={existingSetId}
            onChange={(e) => setExistingSetId(e.target.value)}
            className="w-full rounded-2xl bg-canvas-soft px-4 py-2.5 text-xs font-bold text-ink outline-none"
          >
            {sets.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        )}

        <textarea
          rows={5}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder={t.importSet.pastePlaceholder}
          className="w-full rounded-2xl bg-canvas-soft px-4 py-3 font-mono text-xs text-ink outline-none ring-2 ring-transparent focus:ring-ink/25"
        />

        {/* Validation & Live Card Preview */}
        {rawText.trim() && (
          <div className="space-y-2.5">
            {parsed.ok ? (
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-lime px-3.5 py-1 text-xs font-extrabold text-ink">
                  <Check className="w-3.5 h-3.5" />
                  <span>
                    {parsed.cards.length} {t.importSet.validCardsDetected}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {parsed.cards.slice(0, 2).map((card, i) => (
                    <div
                      key={i}
                      className="rounded-2xl bg-canvas p-3 border border-ink/10 space-y-1.5 text-xs"
                    >
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-ink-muted">
                        {t.importSet.previewTitle} #{i + 1}
                      </div>
                      <CardContentRenderer html={card.frontHtml} className="text-xs font-bold" />
                      <div className="h-px bg-ink/8" />
                      <CardContentRenderer html={card.backHtml} revealAllCloze className="text-xs" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-blossom/60 px-4 py-2.5 text-xs font-bold text-ink">
                {t.importSet.errors[parsed.error] || t.importSet.errors.invalid_json}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 sm:flex sm:justify-end gap-2 pt-3 border-t border-ink/8">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2.5 rounded-full bg-canvas-soft text-xs sm:text-sm font-bold text-ink cursor-pointer"
        >
          {t.modals.close}
        </button>
        <button
          type="submit"
          disabled={!parsed.ok || importing}
          className="px-5 py-2.5 rounded-full bg-ink text-white text-xs sm:text-sm font-extrabold disabled:opacity-40 hover:opacity-90 cursor-pointer"
        >
          {t.importSet.importNow}
        </button>
      </div>
    </form>
  );
}

export function ImportSetModal({
  open,
  onClose,
  defaultMode = 'new',
  defaultSetId = null,
  defaultFolderId = null,
  onImported,
}) {
  const { t } = useStepy();
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title={t.importSet.modalTitle}
      maxWidth="max-w-3xl"
    >
      {open ? (
        <ImportSetForm
          key={`${defaultMode}-${defaultSetId || 'none'}-${defaultFolderId || 'none'}`}
          defaultMode={defaultMode}
          defaultSetId={defaultSetId}
          defaultFolderId={defaultFolderId}
          onClose={onClose}
          onImported={onImported}
        />
      ) : null}
    </ModalShell>
  );
}
