import React, { useEffect } from "react";
import Navbar from "../component/layout/Navbar";
import Footer from "../component/layout/Footer";
import { t } from "@i18n";

export default function MentionsLegales() {
  
  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-orange-500/30">
      <Navbar />

      <main className="pt-32 pb-24 relative overflow-hidden">
        {/* Background elements */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-orange-600/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="container mx-auto px-6 max-w-4xl">
          
          <h1 className="text-4xl md:text-5xl font-black mb-12 tracking-tighter uppercase">
            {t("Mentions")} <span className="text-orange-500">{t("Légales")}</span>
          </h1>

          <div className="space-y-12 text-slate-300 leading-relaxed">
            
            {/* Hébergement */}
            <section className="bg-white/5 p-8 rounded-2xl border border-white/10 hover:border-orange-500/30 transition-colors">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                <span className="w-1 h-8 bg-orange-500 rounded-full"></span>
                {t("Hébergement")}
              </h2>
              <p>
                {t("Le site du Mars.AI Festival est hébergé par")} <strong className="text-white">Greenshift</strong>
                <br />
                9, rue Campagne Première 75014 Paris
              </p>
            </section>

            {/* Directeur de publication */}
            <section className="bg-white/5 p-8 rounded-2xl border border-white/10 hover:border-orange-500/30 transition-colors">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                <span className="w-1 h-8 bg-orange-500 rounded-full"></span>
                {t("Directeur de la Publication")}
              </h2>
              <p className="text-lg">Bruno Smadja</p>
            </section>

            {/* Éditeur */}
            <section className="bg-white/5 p-8 rounded-2xl border border-white/10 hover:border-orange-500/30 transition-colors">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                <span className="w-1 h-8 bg-orange-500 rounded-full"></span>
                {t("Raison sociale & Éditeur")}
              </h2>
              <address className="not-italic">
                <strong className="text-white text-lg block mb-2">Agence MobilEvent</strong>
                4, impasse Truillot<br />
                75011 Paris<br />
                France
              </address>
              
              <div className="mt-6 pt-6 border-t border-white/10">
                <span className="text-sm text-slate-500 uppercase tracking-widest mb-1 block">{t("Contact")}</span>
                <a href="mailto:support@mobilefilmfestival.com" className="text-orange-500 hover:text-white transition-colors text-lg font-mono">
                  support[@]mobilefilmfestival[.]com
                </a>
              </div>
            </section>

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
