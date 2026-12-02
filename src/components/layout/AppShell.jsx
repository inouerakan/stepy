import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  BookOpen,
  FileUp,
  FolderPlus,
  Home,
  Layers,
  Plus,
  Search,
  Sparkles,
  SquarePlus,
  X,
} from 'lucide-react';
import { AmbientBackgroundShapes } from '../ui/AmbientBackgroundShapes';
import { ScallopBadge, StudyMoodSticker } from '../ui/PastelDecorations';
import { useStepy } from '../../store/stepyContext';

export function AppShell({
  activeTab,
  onNavigate,
  searchQuery,
  onSearchChange,
  quickAddOpen,
  setQuickAddOpen,
  onQuickAction,
  children,
}) {
  const { t, prefs, updatePrefs } = useStepy();

  const navItems = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'library', label: t.nav.library, icon: Layers },
    { id: 'study', label: t.nav.study, icon: BookOpen },
    { id: 'stats', label: t.nav.stats, icon: BarChart3 },
  ];

  const toggleLanguage = () => {
    const nextLang = prefs.language === 'id' ? 'en' : 'id';
    updatePrefs({
      language: nextLang,
      ttsLang: nextLang === 'id' ? 'id-ID' : 'en-US',
    });
  };

  return (
    <div className="relative min-h-screen bg-canvas text-ink flex flex-col md:flex-row">
      <AmbientBackgroundShapes />

      {/* Desktop Floating Left Sidebar (16px outer padding + 20px inner padding => brand row starts at 36px) */}
      <aside className="relative z-10 hidden md:flex md:flex-col md:w-24 xl:w-64 md:shrink-0 md:p-4 md:sticky md:top-0 md:h-screen">
        <div className="flex-1 bg-ink text-white rounded-[32px] p-4 xl:p-5 flex flex-col justify-between shadow-xl">
          <div className="space-y-6">
            {/* Brand row (44px tall) */}
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-3 w-full text-left cursor-pointer group h-11"
            >
              <ScallopBadge color="#F6D96B" size={44}>
                <span className="text-lg font-black">S</span>
              </ScallopBadge>
              <div className="hidden xl:block">
                <div className="text-lg font-extrabold tracking-tight leading-none">{t.appName}</div>
                <div className="text-[11px] text-white/60 font-medium mt-1">{t.tagline}</div>
              </div>
            </button>

            {/* Primary Create Button */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setQuickAddOpen(true)}
              className="w-full rounded-full bg-blossom text-ink font-extrabold py-3 px-3 xl:px-4 flex items-center justify-center xl:justify-start gap-2.5 shadow-md cursor-pointer"
            >
              <Plus className="w-5 h-5 shrink-0 stroke-[2.5]" />
              <span className="hidden xl:inline text-sm">{t.nav.create}</span>
            </motion.button>

            {/* Nav Items */}
            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onNavigate(item.id)}
                    className={`relative w-full flex items-center justify-center xl:justify-start gap-3 px-3.5 py-3 rounded-full text-sm font-bold transition-colors cursor-pointer ${
                      isActive ? 'text-ink' : 'text-white/75 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="desktop-nav-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                        className="absolute inset-0 bg-white rounded-full"
                      />
                    )}
                    <Icon className="w-5 h-5 relative z-10 shrink-0" />
                    <span className="hidden xl:inline relative z-10">{item.label}</span>
                  </motion.button>
                );
              })}
            </nav>
          </div>
        </div>
      </aside>

      {/* Main Responsive Workspace (normal side padding, aligned top header with sidebar "Stepy") */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0 pb-28 md:pb-10">
        {/* Top Greeting & Search Bar: md:pt-9 matches sidebar aside(16px) + inner(20px) = 36px */}
        <header className="sticky top-0 z-20 bg-canvas/30 backdrop-blur-xs px-4 sm:px-6 lg:px-8 pt-3.5 pb-3 md:pt-9 md:pb-4 border-b border-ink/5">
          <div className="w-full flex items-center justify-between gap-4 min-h-[44px]">
            <div className="flex items-center gap-3 min-w-0">
              <StudyMoodSticker mood="happy" size={44} float />
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-extrabold text-ink truncate leading-tight">
                  {t.header.greeting}
                </h1>
                <p className="text-xs text-ink-muted font-medium truncate">
                  {t.header.subtitleReady}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Desktop inline search */}
              <div className="hidden sm:flex items-center gap-2 bg-surface rounded-full px-4 py-2 border border-ink/10 shadow-2xs w-56 lg:w-72">
                <Search className="w-4 h-4 text-ink-muted shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={t.header.searchPlaceholder}
                  className="bg-transparent text-xs font-semibold text-ink outline-none w-full placeholder:text-ink-muted/70"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    className="text-ink-muted hover:text-ink cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Mobile quick language switch */}
              <button
                type="button"
                onClick={toggleLanguage}
                className="md:hidden rounded-full bg-surface border border-ink/10 px-3 py-2 text-xs font-extrabold shadow-2xs cursor-pointer"
              >
                {prefs.language === 'id' ? 'ID' : 'EN'}
              </button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onQuickAction('new-card')}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-ink text-white px-4 py-2 text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.quickAdd.newCard}</span>
              </motion.button>
            </div>
          </div>

          {/* Mobile compact search bar */}
          <div className="sm:hidden mt-2.5 flex items-center gap-2 bg-surface rounded-full px-3.5 py-2 border border-ink/10">
            <Search className="w-4 h-4 text-ink-muted shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.header.searchPlaceholder}
              className="bg-transparent text-xs font-semibold text-ink outline-none w-full placeholder:text-ink-muted/70"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </header>

        {/* Page Content with normal horizontal padding */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-5">
          <div className="w-full">{children}</div>
        </main>
      </div>

      {/* Mobile Floating Black Pill Bottom Navigation Dock */}
      <div className="md:hidden fixed bottom-4 inset-x-4 z-30 flex justify-center pointer-events-none">
        <nav className="pointer-events-auto bg-ink text-white rounded-full px-2.5 py-2 shadow-2xl flex items-center gap-1.5 border border-white/10 max-w-sm w-full justify-between">
          {navItems.slice(0, 2).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative flex items-center justify-center w-12 h-11 rounded-full transition-colors cursor-pointer ${
                  isActive ? 'text-ink' : 'text-white/75'
                }`}
                aria-label={item.label}
              >
                {isActive && (
                  <motion.div
                    layoutId="mobile-nav-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    className="absolute inset-0 bg-white rounded-full"
                  />
                )}
                <Icon className="w-5 h-5 relative z-10" />
              </button>
            );
          })}

          {/* Centered Pastel Blossom (+) FAB */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => setQuickAddOpen((v) => !v)}
            className="w-12 h-12 rounded-full bg-blossom text-ink flex items-center justify-center shadow-lg -my-1 cursor-pointer"
            aria-label={t.nav.create}
          >
            <motion.div animate={{ rotate: quickAddOpen ? 45 : 0 }}>
              <Plus className="w-6 h-6 stroke-[2.6]" />
            </motion.div>
          </motion.button>

          {navItems.slice(2).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative flex items-center justify-center w-12 h-11 rounded-full transition-colors cursor-pointer ${
                  isActive ? 'text-ink' : 'text-white/75'
                }`}
                aria-label={item.label}
              >
                {isActive && (
                  <motion.div
                    layoutId="mobile-nav-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    className="absolute inset-0 bg-white rounded-full"
                  />
                )}
                <Icon className="w-5 h-5 relative z-10" />
              </button>
            );
          })}
        </nav>
      </div>

      {/* Dark "Add..." Quick-Action Sheet / Modal */}
      <AnimatePresence>
        {quickAddOpen && (
          <motion.div
            className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-xs flex items-end md:items-center justify-center p-4 pb-22 md:pb-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuickAddOpen(false)}
          >
            <motion.div
              initial={{ y: 50, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 40, opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 340, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-[#141416] text-white rounded-[32px] p-5 shadow-2xl border border-white/10"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-extrabold">{t.quickAdd.title}</h3>
                <button
                  type="button"
                  onClick={() => setQuickAddOpen(false)}
                  className="w-9 h-9 rounded-full bg-blossom text-ink flex items-center justify-center cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>

              <div className="space-y-2.5">
                <QuickActionRow
                  icon={SquarePlus}
                  badgeColor="bg-butter"
                  title={t.quickAdd.newCard}
                  desc={t.quickAdd.newCardDesc}
                  onClick={() => {
                    setQuickAddOpen(false);
                    onQuickAction('new-card');
                  }}
                />
                <QuickActionRow
                  icon={Layers}
                  badgeColor="bg-blossom"
                  title={t.quickAdd.newSet}
                  desc={t.quickAdd.newSetDesc}
                  onClick={() => {
                    setQuickAddOpen(false);
                    onQuickAction('new-set');
                  }}
                />
                <QuickActionRow
                  icon={FolderPlus}
                  badgeColor="bg-sky"
                  title={t.quickAdd.newFolder}
                  desc={t.quickAdd.newFolderDesc}
                  onClick={() => {
                    setQuickAddOpen(false);
                    onQuickAction('new-folder');
                  }}
                />
                <QuickActionRow
                  icon={Sparkles}
                  badgeColor="bg-lavender"
                  title={t.importSet.quickTitle}
                  desc={t.importSet.quickDesc}
                  onClick={() => {
                    setQuickAddOpen(false);
                    onQuickAction('import-set');
                  }}
                />
                <QuickActionRow
                  icon={FileUp}
                  badgeColor="bg-sage"
                  title={t.quickAdd.importBackup}
                  desc={t.quickAdd.importBackupDesc}
                  onClick={() => {
                    setQuickAddOpen(false);
                    onQuickAction('import-json');
                  }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function QuickActionRow({ icon: Icon, badgeColor, title, desc, onClick }) {
  return (
    <motion.button
      type="button"
      whileHover={{ x: 4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="w-full flex items-center gap-3.5 p-3 rounded-2xl bg-white/8 hover:bg-white/14 transition-colors text-left cursor-pointer"
    >
      <div className={`w-10 h-10 rounded-full ${badgeColor} text-ink flex items-center justify-center shrink-0`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <div className="text-sm font-bold text-white leading-tight">{title}</div>
        <div className="text-xs text-white/60 truncate mt-0.5">{desc}</div>
      </div>
    </motion.button>
  );
}
