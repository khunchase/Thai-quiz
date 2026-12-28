import { createContext } from 'react';

/** What "Already solved" does on this screen; no button without it. */
export const SolvedContext = createContext<(() => void) | null>(null);
