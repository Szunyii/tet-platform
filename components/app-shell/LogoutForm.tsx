'use client';

import { LogOut } from 'lucide-react';
import { useActionState } from 'react';

/**
 * A kijelentkezés szerződése. A megosztott komponens nem importál route-fájlból: az
 * `app/(app)/actions.ts` `logoutAction`-je (LogoutState) strukturálisan felel meg neki.
 */
export type LogoutAction = (prev: { error?: string }) => Promise<{ error?: string }>;

export function LogoutForm({ action }: { action: LogoutAction }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="flex flex-col">
      {state.error && (
        <span role="alert" className="px-3 pb-1 text-[12px] text-sidebar-hiba">
          {state.error}
        </span>
      )}
      {/* Az oldalsáv menüpontjaival azonos megjelenés (design.html `.me`). */}
      <button
        type="submit"
        disabled={pending}
        className="flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-[9px] px-3 text-left text-[14.5px] text-sidebar-menu outline-none hover:bg-sidebar-hover focus-visible:ring-3 focus-visible:ring-sidebar-ring/50 disabled:cursor-wait disabled:opacity-60"
      >
        <LogOut aria-hidden strokeWidth={1.8} className="size-[18px] flex-none text-sidebar-ikon" />
        {pending ? 'Kijelentkezés…' : 'Kijelentkezés'}
      </button>
    </form>
  );
}
