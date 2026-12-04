"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { BrandsCarouselSection } from "./BrandsCarouselSection";

const BANNER_SLIDES = [
  {
    id: 1,
    src: "/images/banners/banner-1.png?v=3",
    alt: "Campo Directo - Sin duplicidad de impuestos",
    title: "Sin duplicidad de impuestos",
  },
  {
    id: 2,
    src: "/images/banners/banner-2.jpg?v=3",
    alt: "Campo Directo - Sin efecto cascada de tasas",
    title: "Sin efecto cascada de tasas",
  },
  {
    id: 3,
    src: "/images/banners/banner-3.png?v=3",
    alt: "Campo Directo - Del laboratorio a tu campo",
    title: "Del laboratorio a tu campo",
  },
  {
    id: 4,
    src: "/images/banners/banner-4.png?v=3",
    alt: "Campo Directo - Más directo, más rentable",
    title: "Más directo, más rentable",
  },
  {
    id: 5,
    src: "/images/banners/banner-5.png?v=3",
    alt: "Campo Directo - Facturación directa",
    title: "Facturación directa",
  },
];

export const HeroSection: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % BANNER_SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + BANNER_SLIDES.length) % BANNER_SLIDES.length);
  }, []);

  // Autoplay continuo cada 5 segundos que se reinicia al interactuar
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % BANNER_SLIDES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isPaused, currentSlide]);

  // Soporte táctil swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diffX = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diffX) > 40) {
      if (diffX > 0) nextSlide();
      else prevSlide();
    }
    touchStartX.current = null;
  };

  return (
    <section id="inicio" className="relative w-full bg-slate-50 pb-8 sm:pb-10 border-b border-slate-200/70">
      {/* Carrusel de Banners Panorámico Deslizante */}
      <div
        className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-6"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="relative w-full aspect-[1024/426] min-h-[220px] sm:min-h-[320px] md:min-h-[400px] lg:min-h-[460px] rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl border border-slate-200/80 bg-slate-900 group">
          {/* Pista Deslizante Horizontal (Slider Track) */}
          <div
            className="flex w-full h-full transition-transform duration-700 ease-in-out"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {BANNER_SLIDES.map((slide, index) => (
              <div
                key={slide.id}
                className="w-full h-full shrink-0 relative select-none"
              >
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  priority
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  className="object-cover object-center select-none pointer-events-none"
                />
              </div>
            ))}
          </div>

          {/* Flecha Izquierda - Siempre visible y de alto contraste */}
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Banner anterior"
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-white/90 hover:bg-white text-slate-800 hover:text-campo-green-700 shadow-xl flex items-center justify-center transition-all duration-200 border border-slate-200 hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-campo-green"
          >
            <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
          </button>

          {/* Flecha Derecha - Siempre visible y de alto contraste */}
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Siguiente banner"
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-white/90 hover:bg-white text-slate-800 hover:text-campo-green-700 shadow-xl flex items-center justify-center transition-all duration-200 border border-slate-200 hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-campo-green"
          >
            <ChevronRight className="w-6 h-6 stroke-[2.5]" />
          </button>

          {/* Badge Indicador de Diapositiva Superior */}
          <div className="absolute top-3 sm:top-5 right-3 sm:right-5 z-20 px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-xs font-semibold tracking-wide border border-white/10 select-none">
            {currentSlide + 1} / {BANNER_SLIDES.length}
          </div>

          {/* Indicadores de Diapositiva (Dots) */}
          <div className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/45 backdrop-blur-sm border border-white/10">
            {BANNER_SLIDES.map((slide, index) => {
              const isActive = index === currentSlide;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setCurrentSlide(index)}
                  aria-label={`Ir al banner ${index + 1}: ${slide.title}`}
                  className={`transition-all duration-300 rounded-full ${
                    isActive
                      ? "w-8 h-2.5 bg-campo-yellow shadow-xs"
                      : "w-2.5 h-2.5 bg-white/60 hover:bg-white"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Carrusel de Principales Marcas (Ancho del banner principal y desplazamiento indeterminado) */}
      <BrandsCarouselSection />
    </section>
  );
};
