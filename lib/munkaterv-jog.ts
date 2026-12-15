import type { AppSession } from './session';

/**
 * A terv létrehozása, céljainak szerkesztése és beküldése: az attasé a sajátját, a központ (admin) bármely attaséét
 * – az attasé helyett is. A módosítás kérése és a célállapot attasé-oldali rögzítése csak az attaséé.
 */
export function canSzerkesztTerv(session: AppSession, attaseId: string): boolean {
  return session.role === 'admin' || (session.role === 'attase' && session.userId === attaseId);
}

/** Központi cél, jóváhagyás, visszaküldés, visszanyitás és célállapot-felülírás: csak a központ (admin). */
export function canJovahagy(session: AppSession): boolean {
  return session.role === 'admin';
}

/** Admin minden tervet lát; attasé csak a sajátját. */
export function canNezTerv(session: AppSession, attaseId: string): boolean {
  return session.role === 'admin' || session.userId === attaseId;
}
