// components/ContactSidebar.tsx
import { useNavigate } from "react-router-dom";
import {
  IconPhone,
  IconMapPin,
  IconClock,
  IconTiktok,
  IconFacebook,
  IconArrowRight,
} from "./ContactIcons";

/* ── Bloques de información (sin email) ── */
const INFO_BLOCKS = [
  {
    Icon: IconMapPin,
    label: "Ubicación",
    value: "La Paz, Bolivia\nConsultar dirección por WhatsApp",
  },
  {
    Icon: IconClock,
    label: "Horarios",
    value: "Lun – Vie: 9:00 – 18:00\nSáb: 9:00 – 13:00",
  },
];

/* ── Redes sociales (WhatsApp, TikTok, Facebook) ── */
const SOCIAL = [
  {
    label: "WhatsApp",
    Icon: (props: any) => (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" {...props}>
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
      </svg>
    ),
    href: `https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER}`,
  },
  {
    label: "TikTok",
    Icon: IconTiktok,
    href: import.meta.env.VITE_TIKTOK_URL,
  },
  {
    label: "Facebook",
    Icon: IconFacebook,
    href: import.meta.env.VITE_FACEBOOK_URL,
  },
];

export default function ContactSidebar() {
  const navigate = useNavigate();
  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER || "59170000000";

  // Formato legible para el número (asumimos 591 + 8 dígitos)
  const displayNumber = whatsappNumber.replace(
    /^(\d{3})(\d{4})(\d{4})$/,
    "+$1 $2 $3"
  );

  return (
    <aside className="flex flex-col gap-3">
      {/* ── WhatsApp CTA ─────────────────────────────────────── */}
      <a
        href={`https://wa.me/${whatsappNumber}`}
        target="_blank"
        rel="noopener noreferrer"
        className="relative flex items-center gap-3.5 overflow-hidden rounded-md border border-green-400/30 bg-green-400/10 p-3.5 shadow-sm transition-colors hover:border-green-400/50 hover:bg-green-400/15"
      >
        {/* Franja superior verde */}
        <span className="absolute inset-x-0 top-0 h-0.5 rounded-t-md bg-green-400/50" />

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-green-400/30 bg-green-400/10 text-green-400">
          <IconPhone />
        </div>
        <div>
          <div className="font-bebas text-base tracking-wider text-green-400">
            WhatsApp directo
          </div>
          <div className="mt-1 font-barlow text-xs text-[var(--text-faint,#999)]">
            {displayNumber}
          </div>
        </div>
      </a>

      {/* ── Info blocks ───────────────────────────────────────── */}
      {INFO_BLOCKS.map(({ Icon, label, value }) => (
        <div
          key={label}
          className="flex items-start gap-3 rounded-md border border-[var(--damage-border,#333)] bg-[var(--bg-carbon,#1e1e1e)] p-3.5 transition-colors"
        >
          <div className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded border border-[var(--damage-border-md,#444)] bg-[var(--input-bg,#1a1a1a)] text-[var(--damage-sand,#d4a853)]">
            <Icon />
          </div>
          <div className="min-w-0">
            <div className="mb-1 font-bebas text-sm tracking-wider text-[var(--text-main,#f5f5f5)]">
              {label}
            </div>
            <div className="whitespace-pre-line font-barlow text-xs leading-relaxed text-[var(--text-muted,#aaa)] break-words">
              {value}
            </div>
          </div>
        </div>
      ))}

      {/* ── Divisor ───────────────────────────────────────────── */}
      <hr className="my-0.5 border-[var(--damage-border,#333)]" />

      {/* ── Redes sociales ───────────────────────────────────── */}
      <div>
        <span className="mb-2 block font-barlow text-[9px] font-bold uppercase tracking-[0.2em] text-[var(--damage-sand-dk,#b28b40)]">
          Síguenos
        </span>
<div className="flex gap-2 flex-wrap">
  {SOCIAL.map(({ label, Icon, href }) => (
    <a
      key={label}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 rounded border border-[var(--damage-border-md,#444)] bg-[var(--input-bg,#1a1a1a)] px-3.5 py-1.5 font-barlow text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted,#aaa)] no-underline transition hover:border-[var(--damage-sand,#d4a853)] hover:text-[var(--damage-sand,#d4a853)] hover:bg-[var(--input-bg-focus,#222)]"
    >
      <Icon /> {label}
    </a>
  ))}
</div>
      </div>

      {/* ── Mapa de Google Maps ─────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-md border border-[var(--damage-border,#333)] bg-[var(--bg-carbon,#1e1e1e)] shadow-inner">
        <iframe
          title="Ubicación de Damage Artes Gráficas"
          src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d120!2d-68.153923!3d-16.522869!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e1!3m2!1ses-419!2sbo!4v1715000000000!5m2!1ses-419!2sbo"
          width="100%"
          height="200"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        ></iframe>
        {/* Franja decorativa dorada */}
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-[var(--damage-sand,#d4a853)] rounded-t-md" />
      </div>

      <hr className="my-0.5 border-[var(--damage-border,#333)]" />

      {/* ── Botón catálogo ───────────────────────────────────── */}
      <button
        onClick={() => navigate("/productos")}
        className="flex w-full items-center justify-center gap-2 rounded bg-[var(--damage-sand,#d4a853)] px-4 py-3 font-bebas text-base tracking-wider text-[var(--bg-base,#121212)] transition-colors hover:bg-[var(--damage-sand-lt,#deb76b)]"
      >
        Ver catálogo <IconArrowRight />
      </button>
    </aside>
  );
}