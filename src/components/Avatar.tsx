import { useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { nameOf } from '../stores/auth-store';

/** The account's photo, or the first letter of its name without one, as when offline. */
export function Avatar({ user }: { user: User }) {
  const [failed, setFailed] = useState(false);
  const url = user.user_metadata?.avatar_url;
  if (url && !failed) {
    return (
      <img src={url} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} className="w-11 h-11 shrink-0 rounded-full" />
    );
  }
  return (
    <span aria-hidden className="w-11 h-11 shrink-0 rounded-full bg-app-card border border-edge flex items-center justify-center text-lg font-semibold">
      {[...nameOf(user)][0].toUpperCase()}
    </span>
  );
}
