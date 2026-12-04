"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck, Zap } from "lucide-react";
import { getWhatsAppLink } from "@/data/siteConfig";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

export const CommercialBannerSection: React.FC = () => {
  const whatsappUrl = getWhatsAppLink();

  return (
    <section className="w-full bg-slate-50 py-10 sm:py-12 border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Texto y Propuesta */}
          <div className="text-center lg:text-left space-y-1.5 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-campo-green">
              Soluciones Comerciales para el Agro Argentino
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
              Conectamos el campo con soluciones directas y eficientes
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Comercialización directa, asesoramiento oportuno y condiciones pensadas para maximizar la rentabilidad del productor.
            </p>
          </div>

          {/* Botones de Conversión */}
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto shrink-0">
            <Link
              href="#contacto"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 text-sm sm:text-base font-bold text-white bg-campo-green hover:bg-campo-green-600 active:bg-campo-green-700 border-2 border-campo-green hover:border-campo-green-600 rounded-xl shadow-md hover:shadow-lg transition-all group"
            >
              <span>Contactar al equipo</span>
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-bold text-slate-900 bg-white hover:bg-emerald-50 active:bg-emerald-100 rounded-xl shadow-md hover:shadow-lg transition-all border-2 border-[#25D366]"
            >
              <WhatsAppIcon className="w-5 h-5" />
              <span>Consultar por WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Micro-indicadores de valor */}
        <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm text-slate-700">
          <div className="group flex items-center justify-center sm:justify-start gap-2.5 p-2.5 sm:p-3 rounded-xl bg-slate-100/70 hover:bg-white border border-slate-200/60 hover:border-campo-green/50 hover:shadow-xs transition-all duration-300 cursor-default">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-campo-green group-hover:bg-campo-green group-hover:text-white flex items-center justify-center shrink-0 transition-all duration-300 shadow-2xs group-hover:scale-110">
              <CheckCircle2 className="w-4 h-4 stroke-[2.2] transition-colors" />
            </div>
            <span className="font-semibold text-slate-800 group-hover:text-slate-900 transition-colors">
              Atención directa sin intermediación
            </span>
          </div>

          <div className="group flex items-center justify-center sm:justify-start gap-2.5 p-2.5 sm:p-3 rounded-xl bg-slate-100/70 hover:bg-white border border-slate-200/60 hover:border-campo-green/50 hover:shadow-xs transition-all duration-300 cursor-default">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-campo-green group-hover:bg-campo-green group-hover:text-white flex items-center justify-center shrink-0 transition-all duration-300 shadow-2xs group-hover:scale-110">
              <ShieldCheck className="w-4 h-4 stroke-[2.2] transition-colors" />
            </div>
            <span className="font-semibold text-slate-800 group-hover:text-slate-900 transition-colors">
              Cobertura y presencia en el territorio
            </span>
          </div>

          <div className="group flex items-center justify-center sm:justify-start gap-2.5 p-2.5 sm:p-3 rounded-xl bg-slate-100/70 hover:bg-white border border-slate-200/60 hover:border-campo-green/50 hover:shadow-xs transition-all duration-300 cursor-default">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-campo-green group-hover:bg-campo-green group-hover:text-white flex items-center justify-center shrink-0 transition-all duration-300 shadow-2xs group-hover:scale-110">
              <Zap className="w-4 h-4 stroke-[2.2] transition-colors" />
            </div>
            <span className="font-semibold text-slate-800 group-hover:text-slate-900 transition-colors">
              Agilidad y respuestas comerciales rápidas
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
