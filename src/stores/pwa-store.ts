import { create } from 'zustand';

interface PwaStore {
  /** The app's files are saved on this device. */
  offlineReady: boolean;
  /** A newer version is saved and in charge; this page still runs the old one until it reloads. */
  updateReady: boolean;
}

/** Set by the App-level useRegisterSW() call. */
export const usePwaStore = create<PwaStore>(() => ({ offlineReady: false, updateReady: false }));
