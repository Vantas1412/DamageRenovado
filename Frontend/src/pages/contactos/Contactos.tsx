// src/pages/Contactos.tsx
import ContactSidebar from "./ContactSidebar";
import ContactForm    from "./ContactForm";
import ContactExtra   from "./ContactExtra";
import FeaturesStrip  from "./FeaturesStrip";

export default function Contactos() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-base)", color: "var(--text-main)" }}>
      <div style={{
        padding: "36px 24px 48px",
        maxWidth: "1240px",
        margin: "0 auto",
        width: "100%",
        boxSizing: "border-box",
      }}>
        <style>{`
          .contactos-grid {
            display: grid;
            grid-template-columns: 1fr;
            gap: 24px;
            align-items: start;              /* ← evita que los elementos se estiren en altura */
          }

          @media (min-width: 768px) {
            .contactos-grid {
              grid-template-columns: 280px 1fr;
              gap: 24px;
            }
            .form-extra-col {
              display: flex;
              flex-direction: column;
              gap: 24px;
            }
          }

          @media (min-width: 1024px) {
            .contactos-grid {
              grid-template-columns: 300px 1fr 280px;
              gap: 32px;
            }
            .form-extra-col {
              display: contents;
            }
          }
        `}</style>

        <div className="contactos-grid">
          <ContactSidebar />
          <div className="form-extra-col">
            <ContactForm />
            <ContactExtra />
          </div>
        </div>
      </div>

      <FeaturesStrip />
    </div>
  );
}