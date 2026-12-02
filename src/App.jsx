import { AnimatePresence, motion } from 'motion/react';
import { useRef, useState } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { RichCardEditor } from './components/editor/RichCardEditor';
import { AppShell } from './components/layout/AppShell';
import { ImportSetModal } from './components/ui/ImportSetModal';
import { FolderModal, SetModal } from './components/ui/Modals';
import { DashboardView } from './components/views/DashboardView';
import { LibraryView } from './components/views/LibraryView';
import { SetDetailView } from './components/views/SetDetailView';
import { StatsView } from './components/views/StatsView';
import { StudyView } from './components/views/StudyView';
import { useStepy } from './store/stepyContext';
import { StepyProvider } from './store/useStepyStore';

function SetDetailRoute({ onAddCard, onEditCard, onStartStudy, onImportCards }) {
  const { setId } = useParams();
  const navigate = useNavigate();
  return (
    <SetDetailView
      setId={setId}
      onBack={() => navigate('/library')}
      onAddCard={onAddCard}
      onEditCard={onEditCard}
      onStartStudy={onStartStudy}
      onImportCards={onImportCards}
    />
  );
}

function EditorRoute() {
  const { cardId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { sets, cards } = useStepy();

  const editingCard = cardId ? cards.find((c) => c.id === cardId) || null : null;
  const querySetId = searchParams.get('setId');
  const defaultSetId = editingCard?.setId || querySetId || sets[0]?.id;

  return (
    <RichCardEditor
      key={cardId || `new-${defaultSetId || 'none'}`}
      initialCard={editingCard}
      defaultSetId={defaultSetId}
      onClose={() => navigate(defaultSetId ? `/sets/${defaultSetId}` : '/library')}
      onSaved={() => {}}
    />
  );
}

function StudyRoute() {
  const { setId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const modeParam = searchParams.get('mode');
  const initialMode =
    modeParam === 'quiz' || modeParam === 'recall' || modeParam === 'flip' ? modeParam : 'flip';

  return (
    <StudyView
      setId={setId || null}
      initialMode={initialMode}
      onSelectSet={(nextSetId) => navigate(`/study/${nextSetId}`)}
      onBackToSet={(targetSetId) => navigate(`/sets/${targetSetId}`)}
    />
  );
}

function StepyWorkspace() {
  const { loading, sets, importBackup } = useStepy();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState('');
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [folderModal, setFolderModal] = useState({ open: false, folder: null });
  const [setModal, setSetModal] = useState({ open: false, set: null, defaultFolderId: null });
  const [importModal, setImportModal] = useState({
    open: false,
    mode: 'new',
    setId: null,
    folderId: null,
  });
  const importInputRef = useRef(null);

  const selectedFolderId =
    location.pathname === '/library' ? searchParams.get('folder') || 'all' : 'all';

  // Derive active navigation tab from URL pathname
  const navTab = location.pathname.startsWith('/study')
    ? 'study'
    : location.pathname.startsWith('/stats')
    ? 'stats'
    : location.pathname.startsWith('/library') ||
      location.pathname.startsWith('/sets') ||
      location.pathname.startsWith('/editor')
    ? 'library'
    : 'home';

  // Active set if currently on /sets/:setId or /study/:setId
  const pathParts = location.pathname.split('/').filter(Boolean);
  const currentPathSetId =
    (pathParts[0] === 'sets' || pathParts[0] === 'study') && pathParts[1] ? pathParts[1] : null;

  const handleNavigate = (tab) => {
    if (tab === 'home') navigate('/');
    else if (tab === 'library') navigate('/library');
    else if (tab === 'study') navigate('/study');
    else if (tab === 'stats') navigate('/stats');
  };

  const handleOpenSet = (setId) => {
    navigate(`/sets/${setId}`);
  };

  const handleStartStudy = (setId, mode = 'flip') => {
    navigate(`/study/${setId}?mode=${mode}`);
  };

  const handleOpenEditor = (defaultSetId = currentPathSetId || sets[0]?.id, cardToEdit = null) => {
    if (!defaultSetId && sets.length === 0) {
      setSetModal({ open: true, set: null, defaultFolderId: null });
      return;
    }
    if (cardToEdit) {
      navigate(`/editor/${cardToEdit.id}`);
    } else if (defaultSetId) {
      navigate(`/editor?setId=${defaultSetId}`);
    } else {
      navigate('/editor');
    }
  };

  const handleSelectFolder = (folderId) => {
    if (folderId === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ folder: folderId });
    }
  };

  const handleQuickAction = (action) => {
    if (action === 'new-card') {
      handleOpenEditor(currentPathSetId || sets[0]?.id, null);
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
    } else if (action === 'import-set') {
      setImportModal({
        open: true,
        mode: currentPathSetId ? 'existing' : 'new',
        setId: currentPathSetId,
        folderId:
          selectedFolderId !== 'all' && selectedFolderId !== 'uncategorized'
            ? selectedFolderId
            : null,
      });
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
      navigate('/library');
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
        if (q.trim() && location.pathname !== '/' && location.pathname !== '/library') {
          navigate('/library');
        }
      }}
      quickAddOpen={quickAddOpen}
      setQuickAddOpen={setQuickAddOpen}
      onQuickAction={handleQuickAction}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        >
          <Routes location={location}>
            <Route
              path="/"
              element={
                <DashboardView
                  searchQuery={searchQuery}
                  onOpenSet={handleOpenSet}
                  onStartStudy={handleStartStudy}
                  onNavigateLibrary={(folderId) => {
                    if (typeof folderId === 'string') {
                      navigate(`/library?folder=${encodeURIComponent(folderId)}`);
                    } else {
                      navigate('/library');
                    }
                  }}
                  onOpenEditor={(setId) => handleOpenEditor(setId, null)}
                  onCreateSet={() => setSetModal({ open: true, set: null, defaultFolderId: null })}
                />
              }
            />
            <Route
              path="/library"
              element={
                <LibraryView
                  selectedFolderId={selectedFolderId}
                  onSelectFolder={handleSelectFolder}
                  searchQuery={searchQuery}
                  onOpenSet={handleOpenSet}
                  onNewFolder={() => setFolderModal({ open: true, folder: null })}
                  onEditFolder={(folder) => setFolderModal({ open: true, folder })}
                  onNewSet={(defaultFolderId) =>
                    setSetModal({ open: true, set: null, defaultFolderId })
                  }
                  onEditSet={(setObj) =>
                    setSetModal({ open: true, set: setObj, defaultFolderId: null })
                  }
                  onImportSet={(folderId) =>
                    setImportModal({ open: true, mode: 'new', setId: null, folderId })
                  }
                />
              }
            />
            <Route
              path="/sets/:setId"
              element={
                <SetDetailRoute
                  onAddCard={(setId) => handleOpenEditor(setId, null)}
                  onEditCard={(card) => handleOpenEditor(card.setId, card)}
                  onStartStudy={handleStartStudy}
                  onImportCards={(setId) =>
                    setImportModal({ open: true, mode: 'existing', setId, folderId: null })
                  }
                />
              }
            />
            <Route path="/editor" element={<EditorRoute />} />
            <Route path="/editor/:cardId" element={<EditorRoute />} />
            <Route path="/study" element={<StudyRoute />} />
            <Route path="/study/:setId" element={<StudyRoute />} />
            <Route path="/stats" element={<StatsView />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.div>
      </AnimatePresence>

      <FolderModal
        open={folderModal.open}
        initialFolder={folderModal.folder}
        onClose={() => setFolderModal({ open: false, folder: null })}
        onSaved={(f) => {
          if (f?.id) navigate(`/library?folder=${encodeURIComponent(f.id)}`);
        }}
      />

      <SetModal
        open={setModal.open}
        initialSet={setModal.set}
        defaultFolderId={setModal.defaultFolderId}
        onClose={() => setSetModal({ open: false, set: null, defaultFolderId: null })}
        onSaved={(s) => {
          if (!setModal.set && s?.id) {
            navigate(`/sets/${s.id}`);
          }
        }}
      />

      <ImportSetModal
        open={importModal.open}
        defaultMode={importModal.mode}
        defaultSetId={importModal.setId}
        defaultFolderId={importModal.folderId}
        onClose={() =>
          setImportModal({ open: false, mode: 'new', setId: null, folderId: null })
        }
        onImported={(importedSetId) => {
          navigate(`/sets/${importedSetId}`);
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
