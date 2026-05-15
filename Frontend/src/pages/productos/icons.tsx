/* ─── icons.tsx ─────────────────────────────────────────────────
   Todos los SVG icons del módulo Productos.
   Uso: import { Ico } from "./icons"
──────────────────────────────────────────────────────────────── */

type SvgProps = { size?: number };

const svg = (d: React.ReactNode, size = 16, vb = "0 0 24 24") => (
  <svg width={size} height={size} viewBox={vb} fill="none" stroke="currentColor"
       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {d}
  </svg>
);

export const Ico = {
  Search:  ({ size = 16 }: SvgProps = {}) => svg(<><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>, size),
  X:       ({ size = 14 }: SvgProps = {}) => svg(<><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>, size),
  Message: ({ size = 14 }: SvgProps = {}) => svg(<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>, size),
  Arrow:   ({ size = 13 }: SvgProps = {}) => svg(<><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></>, size),
  Sort:    ({ size = 14 }: SvgProps = {}) => svg(<><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></>, size),
  Refresh: ({ size = 16 }: SvgProps = {}) => svg(<><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></>, size),
  Inbox:   ({ size = 40 }: SvgProps = {}) => svg(<><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z"/></>, size),
  Grid:    ({ size = 15 }: SvgProps = {}) => svg(<><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>, size),
  List:    ({ size = 15 }: SvgProps = {}) => svg(<><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></>, size),
  Images:  ({ size = 13 }: SvgProps = {}) => svg(<><rect x="2" y="8" width="15" height="14" rx="2"/><path d="M22 3H9a2 2 0 00-2 2v3"/><path d="M5 14l4-4 4 4 3-3 3 3"/></>, size),
  Tag:     ({ size = 13 }: SvgProps = {}) => svg(<><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></>, size),
};
