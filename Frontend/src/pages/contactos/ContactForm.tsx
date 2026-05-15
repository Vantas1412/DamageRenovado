// components/ContactSection.tsx
import { useState } from "react";

/* Íconos inline (puedes reemplazarlos por tus propios SVG o una librería) */
const IconCheck = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M20 6L9 17l-5-5" />
  </svg>
);
const IconSend = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);
const IconLoader = () => (
  <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" />
  </svg>
);

/* Redes sociales */
const socialLinks = [
  {
    name: "WhatsApp",
    href: `https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER}`,
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
      </svg>
    ),
  },
  {
    name: "Facebook",
    href: import.meta.env.VITE_FACEBOOK_URL,
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    name: "TikTok",
    href: import.meta.env.VITE_TIKTOK_URL,
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
      </svg>
    ),
  },
];

type FormState = { nombre: string; mensaje: string };
type Errors = Partial<Record<keyof FormState, string>>;
const EMPTY: FormState = { nombre: "", mensaje: "" };

export default function ContactSection() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER;

  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name as keyof FormState]) setErrors((p) => ({ ...p, [name]: "" }));
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!form.nombre.trim()) e.nombre = "El nombre es obligatorio";
    if (!form.mensaje.trim()) e.mensaje = "El mensaje es obligatorio";
    return e;
  };

  const submit = () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    setLoading(true);

    const message = `Hola, soy ${form.nombre}. ${form.mensaje}`;
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    // Simulamos un breve loading y luego abrimos WhatsApp
    setTimeout(() => {
      window.open(url, "_blank");
      setLoading(false);
      setSent(true);
      setForm(EMPTY);
      setTimeout(() => setSent(false), 5000);
    }, 600);
  };

  const inputClass = (field: keyof FormState) =>
    `w-full bg-[var(--input-bg,#1a1a1a)] border ${
      errors[field] ? "border-red-400/60" : "border-[var(--damage-border-md,#333)]"
    } rounded px-3.5 py-2.5 text-sm text-[var(--text-main,#f5f5f5)] font-barlow outline-none transition-colors duration-200 focus:border-[var(--damage-sand,#d4a853)] focus:bg-[var(--input-bg-focus,#222)]`;

  return (
    <div className="relative overflow-hidden rounded-lg border border-[var(--damage-border,#333)] bg-[var(--bg-carbon,#1e1e1e)] shadow-xl h-full">
          {/* Franja dorada superior */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-[var(--damage-sand,#d4a853)] rounded-t-lg" />

          <div className="p-8">
            <h2 className="font-bebas text-2xl tracking-wider text-[var(--text-main,#f5f5f5)] mb-1">
              Envíanos tu consulta
            </h2>
            <p className="font-barlow text-sm text-[var(--text-faint,#999)] mb-8 leading-relaxed">
              ¿Quieres cotizar un pedido? ¿Necesitas personalización para tu empresa o evento?
              Te respondemos a la brevedad.
            </p>

            {/* Banner éxito */}
            {sent && (
              <div className="flex items-center gap-3 mb-6 rounded border border-green-400/30 bg-green-400/10 px-4 py-3 text-green-400 font-barlow text-sm font-semibold">
                <IconCheck />
                Mensaje enviado — te responderemos a la brevedad.
              </div>
            )}

            {/* Formulario */}
            <div className="space-y-5">
              {/* Nombre */}
              <div className="flex flex-col gap-2">
                <label className="font-barlow text-xs font-bold uppercase tracking-widest text-[var(--damage-sand-dk,#b28b40)]">
                  Nombre completo<span className="text-red-400 ml-1">*</span>
                </label>
                <input
                  type="text"
                  name="nombre"
                  placeholder="Tu nombre"
                  value={form.nombre}
                  onChange={set}
                  className={inputClass("nombre")}
                />
                {errors.nombre && (
                  <span className="font-barlow text-xs text-red-400">{errors.nombre}</span>
                )}
              </div>

              {/* Mensaje */}
              <div className="flex flex-col gap-2">
                <label className="font-barlow text-xs font-bold uppercase tracking-widest text-[var(--damage-sand-dk,#b28b40)]">
                  Mensaje<span className="text-red-400 ml-1">*</span>
                </label>
                <textarea
                  name="mensaje"
                  rows={6}
                  placeholder="Cuéntanos en qué podemos ayudarte — producto, cantidad, fecha de entrega..."
                  value={form.mensaje}
                  onChange={set}
                  className={`${inputClass("mensaje")} resize-none leading-relaxed`}
                />
                {errors.mensaje && (
                  <span className="font-barlow text-xs text-red-400">{errors.mensaje}</span>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-4 mt-6 pt-5 border-t border-[var(--damage-border,#333)]">
              <span className="font-barlow text-xs text-[var(--text-faint,#999)]">
                * Campos obligatorios
              </span>
              <button
                onClick={submit}
                disabled={loading}
                className={`inline-flex items-center gap-2 rounded px-6 py-2.5 font-bebas text-base tracking-wider bg-[var(--damage-sand,#d4a853)] text-[var(--bg-base,#121212)] hover:bg-[var(--damage-sand-lt,#deb76b)] transition-colors disabled:opacity-60 disabled:cursor-not-allowed`}
              >
                {loading ? (
                  <>
                    <IconLoader /> Enviando…
                  </>
                ) : (
                  <>
                    <IconSend /> Enviar mensaje
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
  );
}