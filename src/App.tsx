import React from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { StudioProvider, useStudio } from './context/StudioContext';
import { Sidebar } from './components/Sidebar/Sidebar';
import { Header } from './components/Navigation/Header';
import { MobileNav } from './components/Navigation/MobileNav';
import { Toast } from './components/UI/Toast';
import { Dashboard } from './pages/Dashboard';
import { Focus } from './pages/Focus';
import { Sounds } from './pages/Sounds';
import { Tasks } from './pages/Tasks';
import { Analytics } from './pages/Analytics';
import { Profile } from './pages/Profile';
import { Settings } from './pages/Settings';

const AppShell: React.FC = () => {
  const { page, settings } = useStudio();

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return <Dashboard />;
      case 'sounds':
        return <Sounds />;
      case 'tasks':
        return <Tasks />;
      case 'analytics':
        return <Analytics />;
      case 'profile':
        return <Profile />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  if (page === 'focus') {
    return (
      <MotionConfig reducedMotion={settings.animationsEnabled ? 'user' : 'always'}>
        <div className="grain-overlay" aria-hidden="true" />
        <Focus />
        <Toast />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion={settings.animationsEnabled ? 'user' : 'always'}>
      <div className="grain-overlay" aria-hidden="true" />
      <div className="flex min-h-screen bg-[var(--bg)] text-[var(--ink)]">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header />
          <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 pt-5 sm:px-6 sm:pt-6 lg:px-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={page}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
              >
                {renderPage()}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
      <MobileNav />
      <Toast />
    </MotionConfig>
  );
};

export default function App() {
  return (
    <StudioProvider>
      <AppShell />
    </StudioProvider>
  );
}
