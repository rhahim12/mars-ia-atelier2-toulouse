import React, { useState, useEffect } from "react";
import { Cookie, X, Check } from "lucide-react";


// Composant pour gérer le consentement aux cookies, avec une interface utilisateur simple.
export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // On vérifie si l'utilisateur a déjà choisi
    const consent = localStorage.getItem("mars_ai_consent");
    if (!consent) {
      // Si non, on affiche le bandeau après un petit délai (1 seconde)
      const timer = setTimeout(() => setIsVisible(true), 1000);
      return () => clearTimeout(timer);
    }
  }, []);
// Fonction pour gérer l'acceptation des cookies, qui stocke le consentement dans localStorage et masque le bandeau.
  const handleAccept = () => {
    localStorage.setItem("mars_ai_consent", "true");
    setIsVisible(false);
  };
// Fonction pour gérer le refus des cookies, qui stocke le refus dans localStorage et masque le bandeau.
  const handleDecline = () => {
    localStorage.setItem("mars_ai_consent", "false");
    setIsVisible(false);
  };
// Si le bandeau n'est pas visible, on ne rend rien du tout (null).
  if (!isVisible) return null;
// Si le bandeau est visible, on affiche une boîte de dialogue en bas à droite de l'écran
//  avec des informations sur les cookies et des boutons pour accepter ou refuser.
  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full animate-slide-in">
      <div className="bg-[#09090b]/90 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
        
        {/* Header */}
        <div className="flex items-start gap-4 mb-4">
          <div className="p-3 bg-orange-500/10 rounded-xl border border-orange-500/20">
            <Cookie className="w-6 h-6 text-orange-500" />
          </div>
          <div>
            <h4 className="text-white font-bold text-lg">Cookies & IA</h4>
            <p className="text-slate-400 text-xs mt-1 leading-relaxed">
              Nous utilisons des cookies pour optimiser votre expérience dans le Métavers. 
              Vos données ne servent pas à entraîner nos modèles sans votre accord.
            </p>
          </div>
        </div>

        {/* Boutons */}
        <div className="flex gap-3">
          <button 
            onClick={handleDecline}
            className="flex-1 py-2 rounded-lg border border-white/10 text-slate-300 text-sm hover:bg-white/5 transition-colors"
          >
            Refuser
          </button>
          <button 
            onClick={handleAccept}
            className="flex-1 py-2 rounded-lg bg-orange-500 text-white text-sm font-bold hover:bg-orange-600 transition-colors shadow-[0_0_15px_rgba(249,115,22,0.3)]"
          >
            Accepter
          </button>
        </div>

        {/* Bouton fermer discret */}
        <button 
          onClick={handleDecline} 
          className="absolute top-2 right-2 text-slate-500 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

      </div>
    </div>
  );
}