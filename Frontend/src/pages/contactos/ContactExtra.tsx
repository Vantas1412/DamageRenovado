// src/pages/contactos/ContactExtra.tsx

const INFO_ITEMS = [
  {
    title: "Qué incluir en tu mensaje",
    desc: "Producto deseado, cantidad, material, tamaño y fecha de entrega tentativa.",
  },
  {
    title: "Tiempo de respuesta",
    desc: "Te respondemos en menos de 2 horas en horario laboral.",
  },
  {
    title: "¿No sabés qué necesitás?",
    desc: "Contanos tu idea y te asesoramos sin costo.",
  },
  {
    title: "Pedidos urgentes",
    desc: "Consultá disponibilidad; podemos acelerar procesos.",
  },
];

const IconHelp = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const IconChecklist = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M9 11l3 3L22 4" />
    <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
  </svg>
);

export default function ContactExtra() {
  return (
<aside className="bg-[var(--bg-carbon)] border border-[var(--damage-border)] rounded-lg overflow-hidden flex flex-col h-full mt-6 lg:mt-0">
      {/* Franja dorada superior */}
      <div className="h-1 bg-[var(--damage-sand)] rounded-t-lg" />

      {/* Contenido */}
      <div className="p-5 sm:p-6 flex flex-col gap-5 flex-1">
        {/* Encabezado */}
        <div className="flex items-center gap-3">
          <span className="text-[var(--damage-sand)]">
            <IconHelp />
          </span>
          <h3 className="font-bebas text-lg tracking-wider text-[var(--text-main)] leading-none m-0">
            Consejos para tu cotización
          </h3>
        </div>

        {/* Lista de items */}
        <div className="flex flex-col gap-4">
          {INFO_ITEMS.map(({ title, desc }) => (
            <div key={title} className="flex gap-3 items-start">
              <span className="text-[var(--damage-sand)] mt-0.5 shrink-0">
                <IconChecklist />
              </span>
              <div>
                <h4 className="font-barlow text-xs font-bold tracking-wider text-[var(--damage-sand-dk)] mb-1 leading-snug">
                  {title}
                </h4>
                <p className="font-barlow text-sm text-[var(--text-muted)] leading-relaxed m-0">
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Pie sutil */}
        <p className="font-barlow text-xs text-[var(--text-faint)] mt-auto leading-relaxed">
          Cuanta más información nos brindes, más precisa será la cotización.
        </p>
      </div>
    </aside>
  );
}