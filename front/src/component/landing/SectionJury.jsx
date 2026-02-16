import React from "react";
import ChromaGrid from "../reactbits/Chromagrid"; // Ajuste le chemin selon où tu l'as mis
import { Gavel } from "lucide-react";

export default function SectionJury() {
  
  // Données du Jury (Tu pourras mettre de vraies photos plus tard)
  const juryMembers = [
    {
      image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=1000&auto=format&fit=crop",
      title: "Dr. Ava Turing",
      subtitle: "Chercheuse IA & Éthique",
      handle: "Présidente",
      borderColor: "#f97316", // Orange
      gradient: "linear-gradient(145deg, rgba(249,115,22,0.2), #000)",
      url: "/jury/ava-turing" // Lien vers page détail si besoin
    },
    {
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop",
      title: "Marcus Neo",
      subtitle: "Réalisateur Génératif",
      handle: "Jury Image",
      borderColor: "#00f2ff", // Cyan
      gradient: "linear-gradient(145deg, rgba(0, 242, 255, 0.2), #000)",
      url: "/jury/marcus-neo"
    },
    {
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1000&auto=format&fit=crop",
      title: "Elena Code",
      subtitle: "Scénariste & Prompt Artist",
      handle: "Jury Narration",
      borderColor: "#a855f7", // Violet
      gradient: "linear-gradient(145deg, rgba(168, 85, 247, 0.2), #000)",
      url: "/jury/elena-code"
    },
    {
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=1000&auto=format&fit=crop",
      title: "David Synth",
      subtitle: "Compositeur Algorithmique",
      handle: "Jury Son",
      borderColor: "#f97316", // Orange
      gradient: "linear-gradient(145deg, rgba(249,115,22,0.2), #000)",
      url: "/jury/david-synth"
    },
    {
      image: "https://images.unsplash.com/photo-1664575602276-acd073f104c1?q=80&w=1000&auto=format&fit=crop",
      title: "Sarah GPU",
      subtitle: "Ingénieure VFX",
      handle: "Jury Tech",
      borderColor: "#00f2ff", // Cyan
      gradient: "linear-gradient(145deg, rgba(0, 242, 255, 0.2), #000)",
      url: "/jury/sarah-gpu"
    },
    {
      image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=1000&auto=format&fit=crop",
      title: "Kenji Sora",
      subtitle: "Pionnier Vidéo IA",
      handle: "Invité",
      borderColor: "#a855f7", // Violet
      gradient: "linear-gradient(145deg, rgba(168, 85, 247, 0.2), #000)",
      url: "/jury/kenji-sora"
    }
  ];

  return (
    <section id="jury" className="relative w-full py-24 bg-[#050505] overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-orange-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        
        {/* Titre */}
        <div className="mb-16 text-center">
          <div className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-orange-500/30 bg-orange-500/10 backdrop-blur-sm shadow-[0_0_15px_rgba(249,115,22,0.1)]">
             <Gavel className="w-4 h-4 text-orange-500" />
             <span className="text-xs font-mono text-orange-500 tracking-widest uppercase">
               Les Experts
             </span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-white">
            Le Jury <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-purple-600">
              Officiel 2026
            </span>
          </h2>
        </div>

        {/* Grille Chroma */}
        <div className="w-full max-w-6xl mx-auto">
          <ChromaGrid 
            items={juryMembers} 
            radius={250} // Taille de la lampe torche
            columns={3} 
          />
        </div>

      </div>
    </section>
  );
}