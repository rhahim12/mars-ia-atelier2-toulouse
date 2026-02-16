import React, { useState, useEffect } from "react";
import { href, Link, Navigate, redirect, useLocation } from "react-router";
import { Menu, X, Rocket, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  // Gestion du scroll
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Bloquer le scroll du body quand le menu est ouvert
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isMenuOpen]);

  const handleScrollTo = (id) => {
    setIsMenuOpen(false);
    if (location.pathname !== "/") return;
    setTimeout(() => {
      const element = document.getElementById(id);
      if (element) element.scrollIntoView({ behavior: "smooth" });
    }, 300); // Petit délai pour laisser le menu se fermer
  };

  const clique = () => {
    Navigate("ex")
  }




  const navLinks = [
    { name: "Compétition", href: "ex", id: "ex", sub: "La sélection officielle", gradient: "from-orange-500 to-red-600" },
    { name: "Vision", href: "/#vision", id: "vision", sub: "Nos objectifs", gradient: "from-blue-400 to-purple-600" },
    { name: "Jury", href: "/#jury", id: "jury", sub: "Les experts", gradient: "from-pink-500 to-rose-500" },
    { name: "Agenda", href: "/#agenda", id: "agenda", sub: "Conférences & Soirée", gradient: "from-green-400 to-teal-600" },
    { name: "Partenaires", href: "/#partners", id: "partners", sub: "Ils nous soutiennent", gradient: "from-yellow-400 to-amber-600" },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 border-b ${isScrolled && !isMenuOpen
          ? "bg-[#050505]/80 backdrop-blur-md border-white/10 py-4"
          : "bg-transparent border-transparent py-6"
          }`}
      >
        <div className="container mx-auto px-6 flex justify-between items-center relative z-50">

          {/* --- LOGO --- */}
          <Link
            to="/"
            className=" text-2xl font-black tracking-tighter text-white hover:text-orange-500 transition-colors  max-[475px]:ml-24"
            onClick={() => {
              setIsMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            MARS<span className="text-orange-500 ">.AI</span>
          </Link>

          {/* --- RIGHT SIDE : AUTH + MENU TRIGGER --- */}
          <div className="flex items-center gap-6">

            {/* Call to Action (Toujours visible pour la conversion) */}
            <Link
              to="/register"
              className={`hidden md:flex items-center gap-2 text-sm font-bold transition-all duration-300 ${isMenuOpen ? "opacity-0 translate-x-10" : "opacity-100"
                } px-5 py-2.5 rounded-full bg-orange-500 hover:bg-orange-600 text-white shadow-[0_0_20px_rgba(249,115,22,0.3)]`}
            >
              <Rocket className="w-4 h-4" />
              <span>S'inscrire</span>
            </Link>

            {/* LE BOUTON BURGER (Design Moderne) */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="group flex items-center gap-3 focus:outline-none"
            >
              <span className="hidden md:block text-xs font-mono font-bold tracking-[0.2em] text-white uppercase group-hover:text-orange-500 transition-colors">
                {isMenuOpen ? "Fermer" : "Menu"}
              </span>
              <div className={`relative w-10 h-10 rounded-full border border-white/20 flex items-center justify-center transition-all duration-300 group-hover:border-orange-500 group-hover:bg-orange-500/10 ${isMenuOpen ? "rotate-90 border-white" : ""}`}>
                {isMenuOpen ? <X size={20} className="text-white" /> : <Menu size={20} className="text-white" />}
              </div>
            </button>
          </div>
        </div>
      </nav>

      {/* --- FULL SCREEN OVERLAY MENU --- */}
      <div
        className={`fixed inset-0 z-40 bg-[#050505] transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${isMenuOpen ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
          }`}
      >
        {/* Background Decor */}
        <div className="absolute top-0 right-0 w-[50vw] h-[50vw] bg-orange-500/5 rounded-full blur-[150px]" />

        <div className="container mx-auto px-6 h-full flex flex-col justify-center relative z-10">

          <div className="grid grid-cols-1 lg:grid-cols-2 h-full pt-32 pb-12">

            {/* Col Gauche : Navigation Géante */}
            <div className="flex flex-col justify-center space-y-2 ">
              {navLinks.map((link, index) => (
                <div
                  key={link.name}
                  className="group relative overflow-hidden"
                  style={{
                    transitionDelay: isMenuOpen ? `${index * 100}ms` : '0ms',
                    transform: isMenuOpen ? 'translateY(0)' : 'translateY(50px)',
                    opacity: isMenuOpen ? 1 : 0,
                    transition: 'all 0.5s ease-out'
                  }}
                >
                  <a
                    href={link.href}

                    onClick={(e) => {
                      if (location.pathname === "/ex") { e.preventDefault(); handleScrollTo(link.id); }
                    }}
                    className={`block text-5xl md:text-7xl lg:text-8xl font-black text-white hover:text-transparent bg-clip-text bg-gradient-to-r ${link.gradient} transition-all duration-500 uppercase tracking-tighter`}
                  >
                    {link.name}
                  </a>

                  {/* Subtitle / Description au survol */}
                  <div className="hidden md:flex items-center gap-4 text-orange-500 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-[-20px] group-hover:translate-x-2 pl-2">
                    <ArrowRight className="w-6 h-6" />
                    <span className="font-mono text-sm tracking-widest uppercase">{link.sub}</span>
                  </div>
                </div>
              ))}
              <div className="flex justify-around min-[1028px]:hidden">
                <button
                  className="text-white"
                >
                  Connexion
                </button>

                <button
                  className="text-white"
                >
                  Inscription
                </button>
              </div>
            </div>

            {/* Col Droite : Infos Pratiques (Visible Desktop) */}
            <div className={`hidden lg:flex flex-col justify-center items-start pl-20 border-l border-white/5 transition-all duration-1000 delay-300 ${isMenuOpen ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'}`}>
              <div className="mb-12">
                <h4 className="text-sm font-mono text-slate-500 uppercase tracking-widest mb-4">Prochain Événement</h4>
                <p className="text-3xl font-bold text-white mb-2">15 & 16 Juin 2026</p>
                <p className="text-xl text-slate-400">La Plateforme, Marseille</p>
              </div>

              <div className="flex flex-col gap-4 w-full max-w-sm">
                <Link to="/login" onClick={() => setIsMenuOpen(false)} className="py-4 border-b border-white/10 text-white hover:text-orange-500 hover:border-orange-500 transition-colors flex justify-between items-center group">
                  <span className="font-bold text-xl">Se connecter</span>
                  <ArrowRight className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
                <Link to="/register" onClick={() => setIsMenuOpen(false)} className="py-4 border-b border-white/10 text-white hover:text-orange-500 hover:border-orange-500 transition-colors flex justify-between items-center group">
                  <span className="font-bold text-xl">Créer un compte</span>
                  <ArrowRight className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}