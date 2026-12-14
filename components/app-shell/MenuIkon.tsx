import {
  BarChart3,
  BookOpen,
  CalendarRange,
  CircleCheck,
  FileText,
  Globe,
  MessageSquare,
  PanelTop,
  Users,
  type LucideIcon,
} from 'lucide-react';

/** Az oldalsáv menüpontjainak ikonjai útvonal szerint (a design.html ikonkészlete lucide-ból). */
const IKONOK: Record<string, LucideIcon> = {
  '/attekintes': Globe,
  '/terkep': PanelTop,
  '/jelentesek': FileText,
  '/tevekenysegek': CircleCheck,
  '/kommunikacio': MessageSquare,
  '/munkaterv': CalendarRange,
  '/monitoring': BarChart3,
  '/tudastar': BookOpen,
  '/felhasznalok': Users,
};

/** A menüpont ikonja; ismeretlen útvonalnál a táblában megadott szöveges jel. */
export function MenuIkon({ href, tartalek, className }: { href: string; tartalek: string; className?: string }) {
  const Ikon = IKONOK[href];
  if (!Ikon) return <span aria-hidden className={className}>{tartalek}</span>;
  return <Ikon aria-hidden strokeWidth={1.8} className={className} />;
}
