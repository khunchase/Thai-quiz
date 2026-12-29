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
import { ReadingsPage } from './pages/ReadingsPage';
import { WordsPage } from './pages/WordsPage';
import { ProgressPage } from './pages/ProgressPage';
import { SettingsPage } from './pages/SettingsPage';

const tabContent = {
  practice: <PracticePage />,
  stories: <ReadingsPage />,
  words: <WordsPage />,
  progress: <ProgressPage />,
  settings: <SettingsPage />,
};

function App() {
  useApplyLook();
  const currentTab = useNavigationStore((s) => s.currentTab);
  const isQuizActive = useNavigationStore((s) => s.isQuizActive);
  const isFlashcardActive = useNavigationStore((s) => s.isFlashcardActive);
  const isBusy = useNavigationStore((s) => s.isBusy);
  const updateReady = usePwaStore((s) => s.updateReady);

  useRegisterSW({
    onOfflineReady: () => usePwaStore.setState({ offlineReady: true }),
    // Without this, the page reloads itself as soon as a new version is saved, even mid-round.
    onNeedReload: () => usePwaStore.setState({ updateReady: true }),
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      if (registration.active) usePwaStore.setState({ offlineReady: true });
      // An installed app can stay open for days, so coming back to it counts as an opening too.
      const check = () => {
        // Offline, the check fails; the next opening tries again.
        if (document.visibilityState === 'visible') registration.update().catch(() => {});
      };
      check();
      document.addEventListener('visibilitychange', check);
      // The callback above misses versions that come after one that failed to save, so watch who is in charge too.
      let hadVersion = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (hadVersion) usePwaStore.setState({ updateReady: true });
        hadVersion = true;
      });
    },
  });

  const canReload = updateReady && !isQuizActive && !isFlashcardActive && !isBusy;
  useEffect(() => {
    if (!canReload) return;
    const reload = () => {
      if (document.visibilityState === 'visible') window.location.reload();
    };
    reload();
    document.addEventListener('visibilitychange', reload);
    return () => document.removeEventListener('visibilitychange', reload);
  }, [canReload]);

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
      <div className="relative h-full flex flex-col text-txt-primary">
        {tabContent[currentTab]}
        {!isQuizActive && !isFlashcardActive && (
          <>
            <div className="bottom-fade absolute inset-x-0 bottom-0 h-(--menu-room) pointer-events-none" />
            <BottomTabBar />
          </>
        )}
      </div>
    </MotionConfig>
  );
}

export default App;
