import { createContext } from 'react';

/** What "Skip" does on this screen; no button without it. */
export const SolvedContext = createContext<(() => void) | null>(null);
