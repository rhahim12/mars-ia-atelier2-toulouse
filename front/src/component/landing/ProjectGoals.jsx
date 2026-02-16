import React from "react";
import { User, Zap, Rocket } from "lucide-react";
import { t } from "@i18n";

export default function ProjectGoals() {
  const goals = [
    {
      title: "L'HUMAIN AU CENTRE",
      description: t("Mettre l'humain au cœur de la création d'oeuvres générées par IA pour ne pas perdre l'émotion."),
      icon: User,
      color: "#f97316", // Orange
      border: "border-orange-500/20",
      glow: "group-hover:shadow-[0_0_30px_rgba(249,115,22,0.2)]"
    },
    {
      title: "CHALLENGE CRÉATIF",
      description: t("Challenger la créativité des participants grâce à un format très court de 60 secondes."),
      icon: Zap,
      color: "#00f2ff", // Cyan
      border: "border-cyan-500/20",
      glow: "group-hover:shadow-[0_0_30px_rgba(0,242,255,0.2)]"
    },
    {
      title: "FUTURS SOUHAITABLES",
      description: t("Mettre à profit la puissance de l'IA pour illustrer un thème: Imaginez des futurs souhaitables."),
      icon: Rocket,
      color: "#a855f7", // Violet
      border: "border-purple-500/20",
      glow: "group-hover:shadow-[0_0_30px_rgba(168,85,247,0.2)]"
    }
  ];

  return (
    <section className="relative w-full py-24 bg-[#050505] text-white">
      <div className="container mx-auto px-6">
        
        {/* Titre de section */}
        <div className="mb-16">
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter mb-2">
            {t("Objectifs du")} <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-500">
              {t("Festival")}
            </span>
          </h2>
          <div className="w-24 h-1 bg-white/10 rounded-full" />
        </div>

        {/* Grille des 3 cartes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {goals.map((goal, index) => {
            const Icon = goal.icon;
            return (
              <div 
                key={index}
                className={`group p-8 rounded-2xl bg-[#09090b] border ${goal.border} hover:border-opacity-100 transition-all duration-300 hover:-translate-y-2 ${goal.glow}`}
              >
                {/* Icône */}
                <div 
                  className="w-12 h-12 rounded-lg flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110"
                  style={{ backgroundColor: `${goal.color}15` }} // 15 = environ 10% opacité
                >
                  <Icon className="w-6 h-6" style={{ color: goal.color }} />
                </div>

                {/* Texte */}
                <h3 className="text-xl font-bold uppercase tracking-wide mb-4 text-white">
                  {goal.title}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  {goal.description}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
