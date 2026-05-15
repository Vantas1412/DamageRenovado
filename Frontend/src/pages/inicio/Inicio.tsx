// src/pages/inicio/Inicio.tsx
import HeroSection       from "./HeroSection";
import SocialSection     from "./SocialSection";
import CategoriasSection from "./CategoriasSection";
import FeaturesSection   from "./FeaturesSection";
import FooterSection     from "./FooterSection";

export default function Inicio() {
  return (
    <div
      className="min-h-screen transition-colors duration-300"
      style={{ background: "var(--bg-base)", color: "var(--text-main)" }}
    >
      <HeroSection />
      <CategoriasSection />
      <FeaturesSection />
      <SocialSection />
      <FooterSection />
    </div>
  );
}
