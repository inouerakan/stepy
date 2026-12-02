import katex from 'katex';
import 'katex/dist/katex.min.css';
import { useMemo, useState } from 'react';
import { useStepy } from '../../store/stepyContext';
import { ModalShell } from '../ui/Modals';

const QUICK_MATH_SNIPPETS = [
  { label: 'a/b', code: '\\frac{1}{2}' },
  { label: '√x', code: '\\sqrt{3}' },
  { label: '½√2', code: '\\frac{1}{2}\\sqrt{2}' },
  { label: '½√3', code: '\\frac{1}{2}\\sqrt{3}' },
  { label: 'sin θ', code: '\\sin\\theta' },
  { label: 'cos θ', code: '\\cos\\theta' },
  { label: 'tan θ', code: '\\tan\\theta' },
  { label: '°', code: '^\\circ' },
  { label: 'x²', code: 'x^2' },
  { label: 'π', code: '\\pi' },
];

function MathModalForm({ onClose, onInsert }) {
  const { t } = useStepy();
  const [latex, setLatex] = useState('\\frac{1}{2}\\sqrt{3}');
  const [displayMode, setDisplayMode] = useState(false);

  const renderedPreview = useMemo(() => {
    try {
      return katex.renderToString(latex || '\\text{...}', {
        displayMode,
        throwOnError: false,
      });
    } catch {
      return latex;
    }
  }, [latex, displayMode]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!latex.trim()) return;
    onInsert(latex.trim(), displayMode);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {QUICK_MATH_SNIPPETS.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => setLatex((prev) => (prev ? `${prev} ${item.code}` : item.code))}
            className="px-2.5 py-1.5 rounded-full bg-canvas-soft hover:bg-butter text-xs font-bold text-ink transition-colors cursor-pointer"
          >
            {item.label}
          </button>
        ))}
      </div>

      <div>
        <textarea
          rows={3}
          value={latex}
          onChange={(e) => setLatex(e.target.value)}
          placeholder="\sin 30^\circ = \frac{1}{2}"
          className="w-full rounded-2xl bg-canvas-soft px-4 py-3 font-mono text-sm text-ink outline-none ring-2 ring-transparent focus:ring-ink/25"
          autoFocus
        />
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setDisplayMode(false)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
            !displayMode ? 'bg-ink text-white' : 'bg-canvas-soft text-ink'
          }`}
        >
          {t.editor.mathInline}
        </button>
        <button
          type="button"
          onClick={() => setDisplayMode(true)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
            displayMode ? 'bg-ink text-white' : 'bg-canvas-soft text-ink'
          }`}
        >
          {t.editor.mathBlock}
        </button>
      </div>

      <div className="rounded-2xl bg-lavender-soft/45 border border-ink/10 p-4 min-h-16 flex flex-col items-center justify-center">
        <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted mb-1">
          {t.editor.mathPreview}
        </span>
        <div
          className="text-lg text-ink overflow-x-auto max-w-full"
          dangerouslySetInnerHTML={{ __html: renderedPreview }}
        />
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-full bg-canvas-soft text-sm font-bold text-ink cursor-pointer"
        >
          {t.editor.cancel}
        </button>
        <button
          type="submit"
          className="px-5 py-2 rounded-full bg-ink text-white text-sm font-bold hover:opacity-90 cursor-pointer"
        >
          {t.editor.mathInsertBtn}
        </button>
      </div>
    </form>
  );
}

export function MathModal({ open, onClose, onInsert }) {
  const { t } = useStepy();
  return (
    <ModalShell open={open} onClose={onClose} title={t.editor.mathTitle} maxWidth="max-w-lg">
      {open ? <MathModalForm key="math-open" onClose={onClose} onInsert={onInsert} /> : null}
    </ModalShell>
  );
}
