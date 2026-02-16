import React, { useState } from "react";
import { ChevronDown, HelpCircle, MessageSquare } from "lucide-react";
import Navbar from "../component/layout/Navbar";
import Footer from "../component/layout/Footer";

export default function FAQ() {
  // --- DONNÉES DE LA FAQ ---
  const questions = [
    {
      question: "Qu'est-ce que le cinéma génératif ?",
      answer: "Le cinéma génératif utilise l'Intelligence Artificielle (IA) pour créer ou assister la création d'images, de sons et de scénarios. Contrairement à l'animation traditionnelle, l'IA génère les pixels en temps réel ou selon des prompts textuels."
    },
    {
      question: "Comment soumettre mon film ?",
      answer: "Les inscriptions sont ouvertes jusqu'au 30 mai 2026. Vous devez créer un compte sur la plateforme, remplir le formulaire de dépôt et uploader votre fichier vidéo accompagné de la fiche technique des outils IA utilisés."
    },
    {
      question: "Est-ce que le festival est gratuit ?",
      answer: "L'accès aux projections en ligne est 100% gratuit sur inscription. L'accès physique à La Plateforme (Marseille) pour la soirée de clôture et les workshops nécessite un pass payant (voir Billetterie)."
    },
    {
      question: "Quels outils sont acceptés ?",
      answer: "Tous ! Midjourney, Runway, Pika, Sora, Stable Diffusion, ElevenLabs... L'important n'est pas l'outil, mais la vision artistique. Nous demandons simplement une transparence totale sur le workflow."
    },
    {
      question: "Qui détient les droits des films ?",
      answer: "Les créateurs conservent 100% de la propriété intellectuelle de leurs œuvres. Mars.AI demande uniquement un droit de diffusion non-exclusif dans le cadre du festival et de sa communication."
    }
  ];

  // État pour gérer quelle question est ouverte (null = aucune)
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans pt-24">
      {/* <Navbar /> est géré dans App.jsx */}
      
      <div className="container mx-auto px-6 max-w-4xl">
        
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-orange-500/10 mb-6 border border-orange-500/20">
            <HelpCircle className="w-8 h-8 text-orange-500" />
          </div>
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-4">
            Questions <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-purple-600">
              Fréquentes
            </span>
          </h1>
          <p className="text-slate-400">
            Tout ce que vous devez savoir sur le festival Mars.AI, le processus de sélection et l'avenir du cinéma.
          </p>
        </div>

        {/* --- ACCORDION --- */}
        <div className="space-y-4 mb-24">
          {questions.map((item, index) => (
            <div 
              key={index}
              className={`rounded-2xl border transition-all duration-300 ${
                openIndex === index 
                  ? "bg-[#09090b] border-orange-500/50 shadow-[0_0_20px_rgba(249,115,22,0.1)]" 
                  : "bg-transparent border-white/10 hover:border-white/30"
              }`}
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full flex justify-between items-center p-6 text-left focus:outline-none"
              >
                <span className={`font-bold text-lg ${openIndex === index ? "text-white" : "text-slate-300"}`}>
                  {item.question}
                </span>
                <ChevronDown 
                  className={`w-5 h-5 text-orange-500 transition-transform duration-300 ${
                    openIndex === index ? "rotate-180" : "rotate-0"
                  }`} 
                />
              </button>

              <div 
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  openIndex === index ? "max-h-48 opacity-100" : "max-h-0 opacity-0"
                }`}
              >
                <div className="p-6 pt-0 text-slate-400 leading-relaxed border-t border-white/5 mt-2">
                  {item.answer}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Contact Support */}
        <div className="bg-gradient-to-r from-purple-900/20 to-blue-900/20 rounded-3xl p-8 md:p-12 text-center border border-white/10">
          <MessageSquare className="w-10 h-10 text-white mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-white mb-2">Vous n'avez pas trouvé votre réponse ?</h3>
          <p className="text-slate-400 mb-8">Notre équipe (humaine) est là pour vous aider.</p>
          <a href="mailto:support@mars.ai" className="px-8 py-3 rounded-full bg-white text-black font-bold hover:bg-slate-200 transition-colors">
            Contactez le support
          </a>
        </div>

      </div>

      <Footer />
    </div>
  );
}