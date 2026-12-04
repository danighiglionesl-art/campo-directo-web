import React from "react";
import { HeroSection } from "@/components/sections/HeroSection";
import { CommercialBannerSection } from "@/components/sections/CommercialBannerSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { WhatWeDoSection } from "@/components/sections/WhatWeDoSection";
import { WhyUsSection } from "@/components/sections/WhyUsSection";
import { CoverageSection } from "@/components/sections/CoverageSection";
import { QuotationSection } from "@/components/sections/QuotationSection";
import { ContactSection } from "@/components/sections/ContactSection";

export default function Home() {
  return (
    <div className="w-full">
      {/* 1. HERO PRINCIPAL */}
      <HeroSection />

      {/* 2. TU COTIZACIÓN / MARKETPLACE DIRECTO */}
      <QuotationSection />

      {/* 3. BARRA DE CONVERSIÓN COMERCIAL Y CONFIANZA */}
      <CommercialBannerSection />

      {/* 4. QUIÉNES SOMOS */}
      <AboutSection />

      {/* 5. QUÉ HACEMOS */}
      <WhatWeDoSection />

      {/* 6. POR QUÉ CAMPO DIRECTO */}
      <WhyUsSection />

      {/* 7. COBERTURA GEOGRÁFICA */}
      <CoverageSection />

      {/* 8. CONTACTO & REDES */}
      <ContactSection />
    </div>
  );
}
