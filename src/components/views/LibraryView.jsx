import { ArrowRight, Edit3, FolderPlus, Layers, Plus, Trash2, Upload } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo } from 'react';
import { useStepy } from '../../store/stepyContext';
import { getTheme } from '../../utils/theme';
import { FolderIcon } from '../ui/FolderIcon';

export function LibraryView({
  selectedFolderId,
  onSelectFolder,
  searchQuery,
  onOpenSet,
  onNewFolder,
  onEditFolder,
  onNewSet,
  onEditSet,
  onImportSet,
}) {
  const { t, folders, sets, cards, deleteFolder, deleteSet, updateSet } = useStepy();

  const visibleSets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sets.filter((s) => {
      if (selectedFolderId === 'uncategorized' && s.folderId) return false;
      if (selectedFolderId && selectedFolderId !== 'all' && selectedFolderId !== 'uncategorized') {
        if (s.folderId !== selectedFolderId) return false;
      }
      if (!q) return true;
      const cardMatch = cards
        .filter((c) => c.setId === s.id)
        .some(
          (c) =>
            c.frontHtml.toLowerCase().includes(q) ||
            c.backHtml.toLowerCase().includes(q)
        );
      return (
        s.title.toLowerCase().includes(q) ||
        (s.description || '').toLowerCase().includes(q) ||
        cardMatch
      );
    });
  }, [sets, cards, selectedFolderId, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-ink">{t.library.title}</h2>
          <p className="text-xs sm:text-sm font-medium text-ink-muted">{t.library.subtitle}</p>
        </div>

        <div className="grid grid-cols-3 sm:flex sm:flex-wrap sm:items-center gap-2 w-full sm:w-auto">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() =>
              onImportSet(
                selectedFolderId !== 'all' && selectedFolderId !== 'uncategorized'
                  ? selectedFolderId
                  : null
              )
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-lavender px-2.5 sm:px-4 py-2 text-[11px] sm:text-sm font-extrabold text-ink hover:brightness-95 cursor-pointer min-w-0"
          >
            <Upload className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">{t.importSet.button}</span>
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={onNewFolder}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-surface border border-ink/10 px-2.5 sm:px-4 py-2 text-[11px] sm:text-sm font-bold text-ink hover:bg-canvas-soft cursor-pointer min-w-0"
          >
            <FolderPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">{t.library.newFolder}</span>
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() =>
              onNewSet(
                selectedFolderId !== 'all' && selectedFolderId !== 'uncategorized'
                  ? selectedFolderId
                  : null
              )
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-ink text-white px-2.5 sm:px-4 py-2 text-[11px] sm:text-sm font-bold hover:opacity-90 cursor-pointer shadow-xs min-w-0"
          >
            <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">{t.library.newSet}</span>
          </motion.button>
        </div>
      </div>

      {/* Desktop Split: Folder Sidebar + Animated Sets Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-4 space-y-2.5">
          <div className="text-xs font-extrabold uppercase tracking-wider text-ink-muted px-1">
            {t.library.folders}
          </div>
          <div className="flex lg:flex-col gap-2 overflow-x-auto no-scrollbar pb-1">
            {/* All Sets */}
            <button
              type="button"
              onClick={() => onSelectFolder('all')}
              className={`relative shrink-0 flex items-center justify-between gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-colors cursor-pointer ${
                selectedFolderId === 'all'
                  ? 'text-white'
                  : 'bg-surface border border-ink/8 text-ink hover:bg-canvas-soft'
              }`}
            >
              {selectedFolderId === 'all' && (
                <motion.div
                  layoutId="library-folder-pill"
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="absolute inset-0 bg-ink rounded-2xl shadow-sm"
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                <Layers className="w-4 h-4" />
                <span>{t.library.allSets}</span>
              </span>
              <span className="relative z-10 text-xs opacity-70">{sets.length}</span>
            </button>

            {folders.map((folder) => {
              const theme = getTheme(folder.color);
              const count = sets.filter((s) => s.folderId === folder.id).length;
              const isSelected = selectedFolderId === folder.id;
              return (
                <div
                  key={folder.id}
                  onClick={() => onSelectFolder(folder.id)}
                  className={`relative shrink-0 group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-sm font-bold transition-colors cursor-pointer ${
                    isSelected
                      ? 'text-white'
                      : 'bg-surface border border-ink/8 text-ink hover:bg-canvas-soft'
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="library-folder-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 bg-ink rounded-2xl shadow-sm"
                    />
                  )}
                  <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl ${theme.bg} text-ink flex items-center justify-center shrink-0`}
                    >
                      <FolderIcon icon={folder.icon || folder.emoji} className="w-4 h-4" />
                    </span>
                    <span className="truncate max-w-[140px] sm:max-w-none">{folder.name}</span>
                  </div>

                  <div className="relative z-10 flex items-center gap-1 shrink-0">
                    <span className="text-xs opacity-70 mr-1">{count}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditFolder(folder);
                      }}
                      className="p-1.5 rounded-full hover:bg-white/20 opacity-70 hover:opacity-100 cursor-pointer"
                      aria-label={t.library.editFolder}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteFolder(folder.id);
                        if (isSelected) onSelectFolder('all');
                      }}
                      className="p-1.5 rounded-full hover:bg-rose-500/20 opacity-70 hover:opacity-100 cursor-pointer"
                      aria-label={t.library.deleteFolder}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Uncategorized */}
            <button
              type="button"
              onClick={() => onSelectFolder('uncategorized')}
              className={`relative shrink-0 flex items-center justify-between gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-colors cursor-pointer ${
                selectedFolderId === 'uncategorized'
                  ? 'text-white'
                  : 'bg-surface border border-ink/8 text-ink-muted hover:bg-canvas-soft'
              }`}
            >
              {selectedFolderId === 'uncategorized' && (
                <motion.div
                  layoutId="library-folder-pill"
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="absolute inset-0 bg-ink rounded-2xl shadow-sm"
                />
              )}
              <span className="relative z-10">{t.library.uncategorized}</span>
              <span className="relative z-10 text-xs opacity-70">
                {sets.filter((s) => !s.folderId).length}
              </span>
            </button>
          </div>
        </div>

        {/* Sets Grid with Consistent AnimatePresence Transition on Every Folder Switch */}
        <div className="lg:col-span-8 space-y-3">
          <div className="text-xs font-extrabold uppercase tracking-wider text-ink-muted px-1">
            {t.library.sets} ({visibleSets.length})
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${selectedFolderId}-${searchQuery.trim() ? 'filtered' : 'plain'}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              {visibleSets.length === 0 ? (
                <div className="bg-surface rounded-[30px] p-10 text-center border border-ink/8">
                  <p className="text-base font-extrabold text-ink">{t.library.emptySets}</p>
                  <p className="text-xs text-ink-muted mt-1">{t.library.emptyHint}</p>
                  <button
                    type="button"
                    onClick={() => onNewSet(selectedFolderId !== 'all' ? selectedFolderId : null)}
                    className="mt-4 rounded-full bg-ink text-white px-5 py-2.5 text-xs font-extrabold cursor-pointer"
                  >
                    + {t.library.newSet}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {visibleSets.map((set, idx) => {
                    const theme = getTheme(set.color);
                    const setCards = cards.filter((c) => c.setId === set.id);
                    const folder = folders.find((f) => f.id === set.folderId);
                    return (
                      <motion.div
                        key={set.id}
                        initial={{ opacity: 0, y: 14, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{
                          delay: Math.min(0.25, idx * 0.045),
                          type: 'spring',
                          stiffness: 300,
                          damping: 24,
                        }}
                        whileHover={{ y: -4, scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => onOpenSet(set.id)}
                        className={`${theme.bg} rounded-[28px] p-5 flex flex-col justify-between min-h-[190px] cursor-pointer border border-ink/8 shadow-xs`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-3 py-1 rounded-full bg-white/60 text-[11px] font-extrabold text-ink">
                              {set.difficultyTag || 'Study'}
                            </span>
                            {folder && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ink/10 text-[11px] font-bold text-ink">
                                <FolderIcon icon={folder.icon || folder.emoji} className="w-3 h-3" />
                                <span>{folder.name}</span>
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditSet(set);
                              }}
                              className="w-8 h-8 rounded-full bg-white/55 hover:bg-white flex items-center justify-center text-ink cursor-pointer"
                              aria-label={t.library.editSet}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteSet(set.id);
                              }}
                              className="w-8 h-8 rounded-full bg-white/55 hover:bg-white flex items-center justify-center text-ink cursor-pointer"
                              aria-label={t.library.deleteSet}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="my-3">
                          <h3 className="text-lg font-extrabold text-ink leading-snug">{set.title}</h3>
                          {set.description && (
                            <p className="text-xs font-medium text-ink/75 line-clamp-2 mt-1">
                              {set.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-ink/10">
                          <select
                            value={set.folderId || ''}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => updateSet(set.id, { folderId: e.target.value || null })}
                            className="rounded-full bg-white/65 px-2.5 py-1 text-[11px] font-bold text-ink outline-none max-w-[150px]"
                            aria-label={t.library.moveFolder}
                          >
                            <option value="">{t.library.uncategorized}</option>
                            {folders.map((f) => (
                              <option key={f.id} value={f.id}>
                                {f.name}
                              </option>
                            ))}
                          </select>

                          <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold text-ink">
                              {setCards.length} {t.library.cardsCount}
                            </span>
                            <span className="w-8 h-8 rounded-full bg-ink text-white flex items-center justify-center">
                              <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
