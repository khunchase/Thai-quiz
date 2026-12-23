import { useState } from 'react';
import { Card } from './ui/Card';
import { GhostButton, SecondaryButton } from './ui/Button';
import { CheckIcon } from './ui/icons';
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

  return (
    <section>
      <h2 className="mb-3 text-base leading-5 font-semibold">App version</h2>
      <Card>
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <div className="font-medium">{CURRENT_BUILD.version}</div>
          <div className="text-txt-secondary text-sm">Built {formatBuiltAt(CURRENT_BUILD.builtAt)}</div>
        </div>

        <div role="status">
          {state.kind === 'latest' && (
            <div className="mt-3 flex items-center gap-2 text-[15px] font-medium">
              <CheckIcon className="w-5 h-5 shrink-0" />
              You're on the latest version
            </div>
          )}
          {state.kind === 'available' && (
            <div className="mt-3 text-[15px]">
              New version available: <span className="font-medium">{state.latest.version}</span>
              
              <div className="text-txt-secondary text-sm">Built {formatBuiltAt(state.latest.builtAt)}</div>
            </div>
          )}
          {state.kind === 'error' && (
            <div className="mt-3 text-[15px]">Couldn't reach the server. Check your connection and try again.</div>
          )}
          {state.kind === 'updating' && <div className="mt-3 text-txt-secondary text-[15px]">Updating…</div>}
        </div>

        {state.kind === 'available' && (
          <SecondaryButton onClick={update} className="w-full mt-3">
            Update now
          </SecondaryButton>
        )}
        {state.kind !== 'available' && state.kind !== 'updating' && (
          <div className="mt-4 flex items-center justify-between gap-1">
            <SecondaryButton onClick={check} size="small" className="whitespace-nowrap" disabled={state.kind === 'checking'}>
              {state.kind === 'checking' ? 'Checking…' : 'Check for updates'}
            </SecondaryButton>
            <GhostButton size="small" onClick={update} className="-mr-3 whitespace-nowrap">
              Force reload
            </GhostButton>
          </div>
        )}
        <p className="mt-3 text-txt-secondary text-sm">
          New versions load by themselves, never in the middle of a round. Your progress and words are kept.
        </p>
      </Card>
    </section>
  );
}
