import type { Metadata } from 'next';
import { requireSession } from '../../../lib/session';

export const metadata: Metadata = { title: 'Áttekintés' };

// Helykitöltő: az Áttekintés kezdőlap tartalmát külön feladat készíti el.
export default async function AttekintesPage() {
  await requireSession();
  return <p className="text-muted-foreground">Az áttekintés hamarosan elkészül.</p>;
}
