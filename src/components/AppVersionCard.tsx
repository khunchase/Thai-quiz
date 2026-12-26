import { useState } from 'react';
import { Card } from './ui/Card';
import { CheckIcon, DownloadIcon, RefreshIcon } from './ui/icons';
import {
  CURRENT_BUILD,
  fetchLatestBuild,
  formatBuiltAt,
  isSameBuild,
  reloadLatest,
  type BuildInfo,
} from '../lib/app-version';

type CheckState =
  | { kind: 'idle' }
  | { kind: 'checking' }
  | { kind: 'latest' }
  | { kind: 'available'; latest: BuildInfo }
  | { kind: 'error' }
  | { kind: 'updating' };

export function AppVersionCard() {
  const [state, setState] = useState<CheckState>({ kind: 'idle' });

  const check = async () => {
    setState({ kind: 'checking' });
    try {
      const latest = await fetchLatestBuild();
      setState(isSameBuild(latest, CURRENT_BUILD) ? { kind: 'latest' } : { kind: 'available', latest });
    } catch {
      setState({ kind: 'error' });
    }
  };

  const update = async () => {
    setState({ kind: 'updating' });
    try {
      await reloadLatest();
    } catch {
      setState({ kind: 'error' });
    }
  };

  const busy = state.kind === 'checking' || state.kind === 'updating';
  const round = 'w-11 h-11 shrink-0 rounded-full border flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50';

  return (
    <section>
      <h2 className="mb-3 text-base leading-5 font-semibold">App version</h2>
      <Card className="py-3!">
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className="text-[15px] font-medium">{CURRENT_BUILD.version}</div>
            <div className="text-txt-secondary text-sm">{formatBuiltAt(CURRENT_BUILD.builtAt)}</div>
          </div>
          <button type="button" onClick={check} disabled={busy} aria-label="Check for updates" className={`${round} border-edge`}>
            <RefreshIcon className={`w-5 h-5 ${state.kind === 'checking' ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={update}
            disabled={busy}
            aria-label="Update now"
            className={`${round} ${state.kind === 'available' ? 'border-accent-edge bg-accent text-on-accent' : 'border-edge'}`}
          >
            <DownloadIcon className="w-5 h-5" />
          </button>
        </div>
        <div role="status" className="text-sm">
          {state.kind === 'latest' && (
            <div className="mt-2 flex items-center gap-1.5">
              <CheckIcon className="w-4 h-4 shrink-0" />
              You're on the latest version
            </div>
          )}
          {state.kind === 'available' && (
            <div className="mt-2">New version from {formatBuiltAt(state.latest.builtAt)}. Tap the arrow to update.</div>
          )}
          {state.kind === 'error' && (
            <div className="mt-2">Couldn't reach the server. Check your connection and try again.</div>
          )}
          {state.kind === 'updating' && <div className="mt-2 text-txt-secondary">Updating…</div>}
        </div>
      </Card>
    </section>
  );
}
