import React, { useEffect, useState } from "react";

// Ce composant gère le fond étoilé et les étoiles filantes
// Il est conçu pour être très léger (CSS pur)
export default function SpaceBackground() {
  const [shootingStars, setShootingStars] = useState([]);

  // Logique pour générer des étoiles filantes aléatoirement
  useEffect(() => {
    // Premier type : Étoiles filantes classiques (toutes les 3-5s)
    const intervalClassic = setInterval(() => {
      const newStar = {
        id: Date.now(),
        top: Math.random() * 40 + "%", // Plutôt en haut
        left: Math.random() * 90 + "%",
        delay: "0s",
        duration: "3s",
        size: "80px",
        class: "classic"
      };
      setShootingStars((prev) => [...prev, newStar]);
      setTimeout(() => {
        setShootingStars((prev) => prev.filter(star => star.id !== newStar.id));
      }, 4000);
    }, 3500);

    // Deuxième type : "Rapides" ou "Croisées" (plus rares, toutes les 7-10s)
    const intervalRare = setInterval(() => {
      const newStar = {
        id: Date.now() + 1, // ID unique
        top: Math.random() * 60 + "%",
        left: Math.random() * 80 + 20 + "%", // Côté droit
        delay: "0s",
        duration: "1.5s", // Plus rapide
        size: "120px",
        class: "fast"
      };
      setShootingStars((prev) => [...prev, newStar]);
      setTimeout(() => {
        setShootingStars((prev) => prev.filter(star => star.id !== newStar.id));
      }, 2000);
    }, 8000);

    return () => {
      clearInterval(intervalClassic);
      clearInterval(intervalRare);
    };
  }, []);


  return (
    // Le conteneur est fixé en arrière-plan (z-[-1]) et prend tout l'écran
    <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none">
      
      {/* --- STYLE CSS POUR LES ANIMATIONS --- */}
      <style>
        {`
          /* Animation de scintillement subtil pour les étoiles fixes */
          @keyframes twinkle {
            0%, 100% { opacity: 0.3; }
            50% { opacity: 0.5; }
          }

          /* Animation de l'étoile filante */
          @keyframes shoot {
            0% {
              transform: translateX(0) translateY(0) rotate(-45deg) scale(1);
              opacity: 1;
            }
            70% {
              opacity: 1;
            }
            100% {
              transform: translateX(-500px) translateY(500px) rotate(-45deg) scale(0.1);
              opacity: 0;
            }
          }
          
          .star-layer-1 { animation: twinkle 5s infinite ease-in-out; }
          .star-layer-2 { animation: twinkle 7s infinite ease-in-out 1s; }
        `}
      </style>

      {/* --- COUCHE 1 : FOND DÉGRADÉ PROFOND --- */}
      {/* On remplace le noir uni par un dégradé très sombre pour la profondeur */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#020204] via-[#050508] to-[#020204]" />


      {/* --- COUCHE 2 : ÉTOILES FIXES (SVG Pattern léger) --- */}
      {/* On augmente légèrement l'opacité pour qu'elles soient bien visibles (50% & 40%) */}
      <div className="absolute inset-0 opacity-50 mix-blend-screen star-layer-1">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="stars-pattern-1" x="0" y="0" width="200" height="200" patternUnits="userSpaceOnUse">
              {/* On augmente la taille et l'opacité des points */}
              <circle cx="10" cy="10" r="1.2" fill="white" opacity="0.8"/>
              <circle cx="50" cy="80" r="1.0" fill="white" opacity="0.7"/>
              <circle cx="120" cy="30" r="1.5" fill="white" opacity="0.9"/>
              <circle cx="160" cy="150" r="0.8" fill="white" opacity="0.6"/>
              <circle cx="80" cy="180" r="1.1" fill="white" opacity="0.8"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#stars-pattern-1)" />
        </svg>
      </div>
       {/* Une deuxième couche plus subtile */}
      <div className="absolute inset-0 opacity-40 mix-blend-screen star-layer-2" style={{transform: 'rotate(45deg) scale(1.5)'}}>
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
           <rect width="100%" height="100%" fill="url(#stars-pattern-1)" />
        </svg>
      </div>


      {/* --- COUCHE 3 : ÉTOILES FILANTES --- */}
      {shootingStars.map(star => (
        <div
          key={star.id}
          className="absolute bg-gradient-to-l from-transparent via-white to-transparent"
          style={{
            top: star.top,
            left: star.left,
            width: star.size || "80px",
            height: "2px",
            // L'étoile est une ligne avec une "tête" brillante grâce au box-shadow
            boxShadow: "0 0 10px 2px rgba(255, 255, 255, 0.4)",
            animation: `shoot ${star.duration || "3s"} linear forwards`,
            animationDelay: star.delay,
            opacity: 0 // Caché avant le début de l'anim
          }}
        >
          {/* La tête de l'étoile */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[4px] h-[4px] bg-white rounded-full blur-[1px]" />
        </div>
      ))}

      {/* --- COUCHE 4 : PLANÈTES DÉCORATIVES & ASTÉROÏDES (Lointaines) --- */}
      
      {/* Planète type "Mars/Jupiter" (En haut à droite) - Plus visible (opacity-60) */}
      <div 
        className="absolute top-[10%] right-[5%] w-24 h-24 md:w-48 md:h-48 rounded-full opacity-60 blur-[1px] mix-blend-screen pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 30% 30%, rgba(200, 100, 80, 0.9), rgba(100, 40, 30, 0.6), transparent)',
          boxShadow: '0 0 60px rgba(200, 80, 50, 0.4)'
        }}
      />

       {/* Planète type "Lune glacée" (En bas à gauche) - Plus visible (opacity-40) */}
       <div 
        className="absolute bottom-[15%] left-[-5%] w-32 h-32 md:w-64 md:h-64 rounded-full opacity-40 blur-[2px] mix-blend-screen pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 70% 20%, rgba(200, 230, 255, 0.8), rgba(100, 150, 200, 0.4), transparent)',
          boxShadow: '0 0 40px rgba(150, 200, 255, 0.2)'
        }}
      />

      {/* Astéroïde (Forme irrégulière en bas à droite) */}
      <div 
        className="absolute bottom-[25%] right-[15%] w-12 h-10 md:w-20 md:h-16 opacity-50 blur-[0.5px] mix-blend-screen pointer-events-none rotate-12"
        style={{
          borderRadius: '40% 60% 70% 30% / 40% 50% 60% 50%', // Forme patatoïde
          background: 'radial-gradient(circle at 40% 40%, rgba(120, 110, 100, 1), rgba(60, 55, 50, 0.8))',
          boxShadow: 'inset -5px -5px 10px rgba(0,0,0,0.5)'
        }}
      />

    </div>
  );
}