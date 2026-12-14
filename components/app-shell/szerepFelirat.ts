import { szekhelyKod } from '../../lib/attase-orszag';
import { orszagNev } from '../../lib/orszagok';
import type { AppSession } from '../../lib/session';

/** Attasé: a székhely országa, további (régiós) országoknál „+N" (nem törő szóközzel: a „+N" ne törjön egyedül új sorba). */
export function szerepFelirat(user: AppSession): string {
  if (user.role === 'admin') return 'NIÜ admin';
  const szekhely = szekhelyKod(user.orszagok);
  const tovabbi = user.orszagok.length - (szekhely ? 1 : 0);
  return `TéT attasé${szekhely ? ' · ' + orszagNev(szekhely) : ''}${tovabbi > 0 ? ` +${tovabbi}` : ''}`;
}
