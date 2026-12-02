import { AnimatePresence, motion } from 'motion/react';
import { X, ZoomIn } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FOLDER_ICON_IDS, PASTEL_LIST } from '../../utils/theme';
import { useStepy } from '../../store/stepyContext';
import { FolderIcon } from './FolderIcon';

export function ModalShell({ open, onClose, title, maxWidth = 'max-w-md', children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const content = (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink/40 backdrop-blur-xs"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${maxWidth} bg-surface rounded-t-[28px] sm:rounded-[28px] p-4 pb-6 sm:p-6 shadow-2xl border border-ink/10 max-h-[90dvh] overflow-y-auto`}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-ink">{title}</h3>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-canvas-soft hover:bg-ink hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return content;
  return createPortal(content, document.body);
}

function FolderModalForm({ initialFolder, onClose, onSaved }) {
  const { t, createFolder, updateFolder } = useStepy();
  const [name, setName] = useState(initialFolder?.name || '');
  const [color, setColor] = useState(initialFolder?.color || 'butter');
  const [icon, setIcon] = useState(initialFolder?.icon || initialFolder?.emoji || 'book');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    let result;
    if (initialFolder) {
      await updateFolder(initialFolder.id, { name: name.trim(), color, icon });
      result = { ...initialFolder, name: name.trim(), color, icon };
    } else {
      result = await createFolder({ name, color, icon });
    }
    onSaved?.(result);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5">
          {t.modals.folderName}
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Matematika, Biologi, English..."
          className="w-full rounded-2xl bg-canvas-soft px-4 py-3 text-sm font-semibold text-ink outline-none ring-2 ring-transparent focus:ring-ink/25"
          autoFocus
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5">
          {t.modals.folderEmoji}
        </label>
        <div className="flex flex-wrap gap-2">
          {FOLDER_ICON_IDS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setIcon(item)}
              className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-transform cursor-pointer ${
                icon === item
                  ? 'bg-ink text-white scale-105 ring-2 ring-butter'
                  : 'bg-canvas-soft text-ink hover:scale-105'
              }`}
            >
              <FolderIcon icon={item} className="w-4 h-4" />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5">
          {t.modals.pickColor}
        </label>
        <div className="flex flex-wrap gap-2.5">
          {PASTEL_LIST.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setColor(p.id)}
              className={`w-9 h-9 rounded-full border-2 transition-transform cursor-pointer ${
                color === p.id ? 'border-ink scale-110' : 'border-transparent hover:scale-105'
              }`}
              style={{ backgroundColor: p.hex }}
              title={p.label}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2.5 rounded-full bg-canvas-soft text-sm font-bold text-ink cursor-pointer"
        >
          {t.modals.close}
        </button>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-full bg-ink text-white text-sm font-bold hover:opacity-90 cursor-pointer"
        >
          {initialFolder ? t.modals.save : t.modals.create}
        </button>
      </div>
    </form>
  );
}

export function FolderModal({ open, onClose, initialFolder = null, onSaved }) {
  const { t } = useStepy();
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title={initialFolder ? t.library.editFolder : t.library.newFolder}
    >
      {open ? (
        <FolderModalForm
          key={initialFolder?.id || 'new-folder'}
          initialFolder={initialFolder}
          onClose={onClose}
          onSaved={onSaved}
        />
      ) : null}
    </ModalShell>
  );
}

function SetModalForm({ initialSet, defaultFolderId, onClose, onSaved }) {
  const { t, folders, createSet, updateSet } = useStepy();
  const [title, setTitle] = useState(initialSet?.title || '');
  const [description, setDescription] = useState(initialSet?.description || '');
  const [difficultyTag, setDifficultyTag] = useState(initialSet?.difficultyTag || 'Medium');
  const [color, setColor] = useState(initialSet?.color || 'lavender');
  const [folderId, setFolderId] = useState(initialSet?.folderId || defaultFolderId || '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    let result;
    if (initialSet) {
      const patch = {
        title: title.trim(),
        description: description.trim(),
        difficultyTag: difficultyTag.trim() || 'Study',
        color,
        folderId: folderId || null,
      };
      await updateSet(initialSet.id, patch);
      result = { ...initialSet, ...patch };
    } else {
      result = await createSet({
        title,
        description,
        difficultyTag,
        color,
        folderId: folderId || null,
      });
    }
    onSaved?.(result);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5">
          {t.modals.setTitle}
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Sudut Spesial Trigonometri, Kosakata..."
          className="w-full rounded-2xl bg-canvas-soft px-4 py-3 text-sm font-semibold text-ink outline-none ring-2 ring-transparent focus:ring-ink/25"
          autoFocus
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5">
          {t.modals.setDesc}
        </label>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-2xl bg-canvas-soft px-4 py-2.5 text-sm font-medium text-ink outline-none ring-2 ring-transparent focus:ring-ink/25 resize-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5">
            {t.modals.pickFolder}
          </label>
          <select
            value={folderId}
            onChange={(e) => setFolderId(e.target.value)}
            className="w-full rounded-2xl bg-canvas-soft px-3.5 py-2.5 text-sm font-semibold text-ink outline-none"
          >
            <option value="">{t.library.uncategorized}</option>
            {folders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5">
            {t.modals.setTag}
          </label>
          <input
            type="text"
            value={difficultyTag}
            onChange={(e) => setDifficultyTag(e.target.value)}
            placeholder="Medium, Exam..."
            className="w-full rounded-2xl bg-canvas-soft px-3.5 py-2.5 text-sm font-semibold text-ink outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5">
          {t.modals.pickColor}
        </label>
        <div className="flex flex-wrap gap-2.5">
          {PASTEL_LIST.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setColor(p.id)}
              className={`w-9 h-9 rounded-full border-2 transition-transform cursor-pointer ${
                color === p.id ? 'border-ink scale-110' : 'border-transparent hover:scale-105'
              }`}
              style={{ backgroundColor: p.hex }}
              title={p.label}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2.5 rounded-full bg-canvas-soft text-sm font-bold text-ink cursor-pointer"
        >
          {t.modals.close}
        </button>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-full bg-ink text-white text-sm font-bold hover:opacity-90 cursor-pointer"
        >
          {initialSet ? t.modals.save : t.modals.create}
        </button>
      </div>
    </form>
  );
}

export function SetModal({ open, onClose, initialSet = null, defaultFolderId = null, onSaved }) {
  const { t } = useStepy();
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title={initialSet ? t.library.editSet : t.library.newSet}
    >
      {open ? (
        <SetModalForm
          key={`${initialSet?.id || 'new-set'}-${defaultFolderId || 'none'}`}
          initialSet={initialSet}
          defaultFolderId={defaultFolderId}
          onClose={onClose}
          onSaved={onSaved}
        />
      ) : null}
    </ModalShell>
  );
}

export function ImageLightbox({ src, onClose }) {
  const content = (
    <AnimatePresence>
      {src && (
        <motion.div
          className="fixed inset-0 z-50 bg-ink/85 backdrop-blur-md flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white text-ink flex items-center justify-center shadow-lg cursor-pointer"
            aria-label="Close zoomed image"
          >
            <X className="w-5 h-5" />
          </button>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative max-w-4xl max-h-[85vh] bg-white rounded-3xl p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={src}
              alt="Zoomed flashcard media"
              className="max-h-[78vh] w-auto rounded-2xl object-contain"
            />
            <div className="flex items-center justify-center gap-1.5 pt-2 text-xs font-semibold text-ink-muted">
              <ZoomIn className="w-3.5 h-3.5" />
              <span>Stepy Media Preview</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return content;
  return createPortal(content, document.body);
}
