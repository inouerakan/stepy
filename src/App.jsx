import { AnimatePresence, motion } from 'motion/react';
import { useRef, useState } from 'react';
import { RichCardEditor } from './components/editor/RichCardEditor';
import { AppShell } from './components/layout/AppShell';
import { FolderModal, SetModal } from './components/ui/Modals';
import { DashboardView } from './components/views/DashboardView';
import { LibraryView } from './components/views/LibraryView';
import { SetDetailView } from './components/views/SetDetailView';
import { StatsView } from './components/views/StatsView';
import { StudyView } from './components/views/StudyView';
import { useStepy } from './store/stepyContext';
import { StepyProvider } from './store/useStepyStore';

function StepyWorkspace() {
  const { loading, sets, importBackup } = useStepy();

  // Primary route state: 'home' | 'library' | 'set-detail' | 'editor' | 'study' | 'stats'
  const [route, setRoute] = useState('home');
  const [selectedFolderId, setSelectedFolderId] = useState('all');
  const [activeSetId, setActiveSetId] = useState(null);
  const [editingCard, setEditingCard] = useState(null);
  const [studyMode, setStudyMode] = useState('flip');
  const [searchQuery, setSearchQuery] = useState('');

  // Quick-add & modals
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [folderModal, setFolderModal] = useState({ open: false, folder: null });
  const [setModal, setSetModal] = useState({ open: false, set: null, defaultFolderId: null });
  const importInputRef = useRef(null);

  const navTab =
    route === 'set-detail' || route === 'editor'
      ? 'library'
      : route;

  const handleNavigate = (tab) => {
    setRoute(tab);
    if (tab === 'study' && !activeSetId && sets[0]) {
      setActiveSetId(sets[0].id);
    }
  };

  const handleOpenSet = (setId) => {
    setActiveSetId(setId);
    setRoute('set-detail');
  };

  const handleStartStudy = (setId, mode = 'flip') => {
    setActiveSetId(setId);
    setStudyMode(mode);
    setRoute('study');
  };

  const handleOpenEditor = (defaultSetId = activeSetId || sets[0]?.id, cardToEdit = null) => {
    if (!defaultSetId && sets.length === 0) {
      setSetModal({ open: true, set: null, defaultFolderId: null });
      return;
    }
    if (defaultSetId) setActiveSetId(defaultSetId);
    setEditingCard(cardToEdit);
    setRoute('editor');
  };

  const handleQuickAction = (action) => {
    if (action === 'new-card') {
      handleOpenEditor(activeSetId || sets[0]?.id, null);
    } else if (action === 'new-set') {
      setSetModal({
        open: true,
        set: null,
        defaultFolderId:
          selectedFolderId !== 'all' && selectedFolderId !== 'uncategorized'
            ? selectedFolderId
            : null,
      });
    } else if (action === 'new-folder') {
      setFolderModal({ open: true, folder: null });
    } else if (action === 'import-json') {
      importInputRef.current?.click();
    }
  };

  const handleQuickImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importBackup(JSON.parse(text));
      setRoute('library');
    } catch {
      // ignore invalid JSON
    }
    e.target.value = '';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <div className="rounded-full bg-ink text-white px-6 py-3 text-sm font-extrabold animate-pulse">
          Stepy...
        </div>
      </div>
    );
  }

  return (
    <AppShell
      activeTab={navTab}
      onNavigate={handleNavigate}
      searchQuery={searchQuery}
      onSearchChange={(q) => {
        setSearchQuery(q);
        if (q.trim() && route !== 'home' && route !== 'library') {
          setRoute('library');
        }
      }}
      quickAddOpen={quickAddOpen}
      setQuickAddOpen={setQuickAddOpen}
      onQuickAction={handleQuickAction}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`${route}-${route === 'set-detail' || route === 'study' ? activeSetId || 'none' : 'view'}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        >
          {route === 'home' && (
            <DashboardView
              searchQuery={searchQuery}
              onOpenSet={handleOpenSet}
              onStartStudy={handleStartStudy}
              onNavigateLibrary={(folderId) => {
                if (typeof folderId === 'string') setSelectedFolderId(folderId);
                setRoute('library');
              }}
              onOpenEditor={(setId) => handleOpenEditor(setId, null)}
              onCreateSet={() => setSetModal({ open: true, set: null, defaultFolderId: null })}
            />
          )}

          {route === 'library' && (
            <LibraryView
              selectedFolderId={selectedFolderId}
              onSelectFolder={setSelectedFolderId}
              searchQuery={searchQuery}
              onOpenSet={handleOpenSet}
              onNewFolder={() => setFolderModal({ open: true, folder: null })}
              onEditFolder={(folder) => setFolderModal({ open: true, folder })}
              onNewSet={(defaultFolderId) => setSetModal({ open: true, set: null, defaultFolderId })}
              onEditSet={(setObj) => setSetModal({ open: true, set: setObj, defaultFolderId: null })}
            />
          )}

          {route === 'set-detail' && (
            <SetDetailView
              setId={activeSetId}
              onBack={() => setRoute('library')}
              onAddCard={(setId) => handleOpenEditor(setId, null)}
              onEditCard={(card) => handleOpenEditor(card.setId, card)}
              onStartStudy={handleStartStudy}
            />
          )}

          {route === 'editor' && (
            <RichCardEditor
              initialCard={editingCard}
              defaultSetId={activeSetId || sets[0]?.id}
              onClose={() => setRoute(activeSetId ? 'set-detail' : 'library')}
              onSaved={() => {}}
            />
          )}

          {route === 'study' && (
            <StudyView
              setId={activeSetId}
              initialMode={studyMode}
              onSelectSet={(setId) => setActiveSetId(setId)}
              onBackToSet={(setId) => {
                setActiveSetId(setId);
                setRoute('set-detail');
              }}
            />
          )}

          {route === 'stats' && <StatsView />}
        </motion.div>
      </AnimatePresence>

      <FolderModal
        open={folderModal.open}
        initialFolder={folderModal.folder}
        onClose={() => setFolderModal({ open: false, folder: null })}
        onSaved={(f) => {
          if (f?.id) setSelectedFolderId(f.id);
        }}
      />

      <SetModal
        open={setModal.open}
        initialSet={setModal.set}
        defaultFolderId={setModal.defaultFolderId}
        onClose={() => setSetModal({ open: false, set: null, defaultFolderId: null })}
        onSaved={(s) => {
          if (!setModal.set && s?.id) {
            setActiveSetId(s.id);
            setRoute('set-detail');
          }
        }}
      />

      <input
        ref={importInputRef}
        type="file"
        accept="application/json"
        onChange={handleQuickImport}
        className="hidden"
      />
    </AppShell>
  );
}

function App() {
  return (
    <StepyProvider>
      <StepyWorkspace />
    </StepyProvider>
  );
}

export default App;
