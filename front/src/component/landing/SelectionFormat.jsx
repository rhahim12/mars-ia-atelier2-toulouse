import React from "react";
import { Clock, Film, Users, Trophy, Cpu, ArrowRight } from "lucide-react";
import { t } from "@i18n";

export default function SelectionFormat() {
  const steps = [
    {
      id: "01",
      label: "2 MOIS",
      title: "APPEL À PROJETS",
      desc: t("Ouverture des soumissions internationales via la plateforme dédiée."),
      icon: Clock,
      color: "#3b82f6" // Bleu
    },
    {
      id: "02",
      label: "50 FILMS",
      title: "SÉLECTION",
      desc: t("Le comité IA & Humain retient les œuvres les plus innovantes."),
      icon: Film,
      color: "#a855f7" // Violet
    },
    {
      id: "03",
      label: "WEB & RS",
      title: "DIFFUSION DIGITALE",
      desc: t("VISIBILÉ MONDIALE VIA LES RESEAUX SOCIAUX ET PLATEFORMES."),
      icon: Users,
      color: "#ec4899" // Rose
    },
    {
      id: "04",
      label: "FESTIVAL",
      title: "CÉRÉMONIE",
      desc: t("Projection grand format à Marseille et remise des Mars d'Or."),
      icon: Trophy,
      color: "#f97316" // Orange
    }
  ];

  return (
    <section className="relative w-full py-24 bg-[#050505] text-white overflow-hidden">
      <div className="container mx-auto px-6">
        
        {/* Titre */}
        <div className="text-center mb-20">
          <span className="text-[#00f2ff] font-mono text-sm tracking-widest uppercase mb-2 inline-flex items-center gap-2">
            <Cpu className="w-4 h-4" /> {t("Processus")}
          </span>
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-white">
            {t("Format de la")} <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00f2ff] to-[#3b82f6]">
              {t("Sélection")}
            </span>
          </h2>
        </div>

        {/* Timeline Container */}
        <div className="relative">
          
          {/* Ligne de connexion (Visible uniquement sur Desktop) */}
          <div className="hidden md:block absolute top-12 left-0 w-full h-1 bg-white/10 rounded-full">
            <div className="absolute top-0 left-0 h-full w-3/4 bg-gradient-to-r from-blue-500 via-purple-500 to-orange-500 opacity-50 blur-[2px]" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={index} className="relative flex flex-col items-center text-center group">
                  
                  {/* Point de connexion (Le "Node") */}
                  <div 
                    className="relative z-10 w-24 h-24 rounded-full bg-[#09090b] border border-white/10 flex items-center justify-center mb-6 transition-all duration-500 group-hover:scale-110 group-hover:border-white/30"
                    style={{ boxShadow: `0 0 0 4px #050505` }} // Contour pour couper la ligne
                  >
                    {/* Cercle coloré intérieur */}
                    <div 
                      className="absolute inset-2 rounded-full opacity-20 group-hover:opacity-40 transition-opacity duration-500"
                      style={{ background: step.color }}
                    />
                    <Icon className="w-8 h-8 relative z-20" style={{ color: step.color }} strokeWidth={1.5} />
                    
                    {/* Petit badge numéro */}
                    <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-[#1a1a1a] border border-white/10 flex items-center justify-center text-xs font-mono text-slate-400">
                      {step.id}
                    </div>
                  </div>

                  {/* Contenu Texte */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold font-mono tracking-widest" style={{ color: step.color }}>
                      {step.label}
                    </span>
                    <h3 className="text-xl font-bold text-white uppercase">
                      {step.title}
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed max-w-[200px] mx-auto">
                      {step.desc}
                    </p>
                  </div>

                </div>
              );
            })}
          </div>
        </div>
        
        {/* Bouton Participer */}
        <div className="mt-16 flex justify-center w-full">
          <button className="w-full sm:w-auto px-8 py-4 bg-blue-500 text-white font-bold rounded-full hover:bg-orange-600 hover:shadow-[0_0_20px_rgba(249,115,22,0.4)] transition-all duration-300 flex items-center justify-center gap-2">
            <span>{t("PARTICIPER MAINTENANT")}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
   
    </section>
  );
}
