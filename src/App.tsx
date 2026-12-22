import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useNavigationStore } from './stores/navigation-store';
import { usePwaStore } from './stores/pwa-store';
import { useAuthStore } from './stores/auth-store';
import { useApplyLook } from './lib/look';
import { initSync } from './lib/sync';
import { BottomTabBar } from './components/BottomTabBar';
import { PracticePage } from './pages/PracticePage';
import { WordsPage } from './pages/WordsPage';
import { ProgressPage } from './pages/ProgressPage';
import { SettingsPage } from './pages/SettingsPage';

const tabContent = {
  practice: <PracticePage />,
  words: <WordsPage />,
  progress: <ProgressPage />,
  settings: <SettingsPage />,
};

function App() {
  useApplyLook();
  const currentTab = useNavigationStore((s) => s.currentTab);
  const isQuizActive = useNavigationStore((s) => s.isQuizActive);
  const isFlashcardActive = useNavigationStore((s) => s.isFlashcardActive);
  const setPwaStatus = usePwaStore((s) => s.setStatus);

  const {
    offlineReady: [offlineReady],
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // Offline, the check fails; the next opening tries again.
      registration?.update().catch(() => {});
    },
  });

  useEffect(() => {
    setPwaStatus(offlineReady, needRefresh, updateServiceWorker);
  }, [offlineReady, needRefresh, updateServiceWorker, setPwaStatus]);

  useEffect(() => {
    useAuthStore.getState().init();
    initSync();
    // Left behind by the version that fetched its fonts from Google.
    if ('caches' in window) {
      for (const name of ['google-fonts-stylesheets', 'google-fonts-webfonts']) caches.delete(name).catch(() => {});
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="h-full flex flex-col bg-app-bg text-txt-primary">
        {tabContent[currentTab]}
        {!isQuizActive && !isFlashcardActive && <BottomTabBar />}
      </div>
    </MotionConfig>
  );
}

export default App;
