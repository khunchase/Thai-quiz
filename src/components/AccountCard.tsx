import { nameOf, useAuthStore } from '../stores/auth-store';
import { isSupabaseConfigured } from '../services/supabase';
import { Avatar } from './Avatar';
import { AccentButton, GhostButton } from './ui/Button';
import { Card } from './ui/Card';

export function AccountCard() {
  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);
  const signInWithGoogle = useAuthStore((s) => s.signInWithGoogle);
  const signOut = useAuthStore((s) => s.signOut);

  if (!isSupabaseConfigured) return null;

  return (
    <section>
      <h2 className="mb-3 text-base leading-5 font-semibold">Account</h2>
      <Card>
        {loading ? (
          <div className="text-txt-secondary text-[15px]">Checking sign-in status…</div>
        ) : user ? (
          <div className="flex items-center gap-3">
            <Avatar user={user} />
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{nameOf(user)}</div>
              <div className="text-txt-secondary text-sm truncate">{user.email}</div>
            </div>
            <GhostButton onClick={() => signOut()} className="shrink-0 -mr-3">
              Sign out
            </GhostButton>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <p className="text-txt-secondary text-[15px]">
              Sign in to keep your progress safe and see it on your other devices. What you've learned on this one is
              kept.
            </p>
            <AccentButton size="medium" onClick={() => signInWithGoogle()}>
              Sign in with Google
            </AccentButton>
          </div>
        )}
      </Card>
    </section>
  );
}
