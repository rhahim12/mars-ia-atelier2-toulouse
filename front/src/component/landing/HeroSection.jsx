import React, { useState, useEffect } from "react";
import { ArrowRight, Info, Sparkles, Clock, Ticket, Users, Eye } from "lucide-react";
import MarsBackground from "./MarsBackground";
import body from "../../../image/body.png";   
import { t } from "@i18n";
import { Link, useNavigate } from "react-router";
import NotificationToasts from "../NotificationToasts";


export default function HeroSection() {
  const navigate = useNavigate();
  const [toasts, setToasts] = useState([]);

  const handleParticipate = () => {
    const userId = localStorage.getItem("marsai_user_id");
    if (userId) {
      navigate("/FilmForm");
    } else {
      setToasts((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: "INFO",
          title: t("Compte requis"),
          content: t("Veuillez vous connecter ou vous inscrire."),
        },
      ]);
    }
  };

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    // Date du festival : 18 Juin 2026
    const targetDate = new Date("2026-06-18T00:00:00").getTime();

    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference <= 0) {
        return null; // Le festival a commencé
      }

      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((difference % (1000 * 60)) / 1000)
      };
    };

    // Initial call
    const initialTime = calculateTimeLeft();
    if (initialTime === null) {
      setTimeLeft(null);
    } else {
      setTimeLeft(initialTime);
      
      const interval = setInterval(() => {
        const time = calculateTimeLeft();
        if (time === null) {
          clearInterval(interval);
          setTimeLeft(null);
        } else {
          setTimeLeft(time);
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, []);

  return (
       
    
    <section className="relative w-full min-h-screen flex flex-col justify-center overflow-hidden bg-transparent text-white font-sans">
      <NotificationToasts
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />

      {/* --- ZONE D'ARRIÈRE-PLAN HYBRIDE --- */}
  

      {/* LAYER 1 : L'Image statique de Marseille */}
      <div className="absolute inset-0 z-0 opacity-60 mix-blend-screen">
        <img
          src={body}
          alt={t("Marseille Futuriste")}
          className="w-full h-full object-cover scale-105" // scale-105 pour un léger effet de zoom si tu animes plus tard
        />
      </div>

      {/* LAYER 2 : Le Dégradé Sombre (CRUCIAL pour la lisibilité) */}
      {/* Il est plus sombre en bas pour que le texte et les boutons ressortent bien */}
      <div className="absolute inset-0 z-[1] bg-gradient-to-t from-[#050505] via-transparent to-transparent" />

      {/* LAYER 3 (Optionnel) : L'animation Three.js pour le mouvement */}
      {/* On utilise mix-blend-screen et une faible opacité pour que les particules s'ajoutent à l'image sans la cacher */}
      <div className="absolute inset-0 z-[2] opacity-40 mix-blend-screen pointer-events-none">
        <MarsBackground />
      </div>


      {/* --- CONTENU PRINCIPAL (Rien ne change ici) --- */}
      <div className="relative z-10 container mx-auto px-6 pt-20 flex flex-col items-center text-center">

        {/* Petit Tag au dessus */}
        <div className="mb-8 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-red-500/30 bg-red-500/10 backdrop-blur-sm shadow-[0_0_15px_rgba(249,115,22,0.2)]">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <Sparkles className="w-4 h-4 text-red-400" />
          <span className="text-xs font-mono text-red-400 tracking-widest uppercase">
            {t("FESTIVAL INTERNATIONAL DU FILM IA")}
          </span>
        </div>

        {/* Titre */}
        <h1
          className="font-black tracking-tighter mb-6 leading-[1.1] drop-shadow-2xl"
          style={{ fontSize: 'clamp(3rem, 6vw, 8rem)' }}
        >
          {t("IMAGINEZ DES FUTURS")} <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-pink-500 to-purple-500">
            {t("SOUHAITABLES")}
          </span>
        </h1>

        {/* Sous-titre */}
        <p className="text-lg md:text-xl text-slate-200 font-medium tracking-wide max-w-3xl mb-10 leading-relaxed drop-shadow-md">
          {t("Le festival de courts-métrage de 60 secondes réalisés par IA.")} <br />
          {t("2 jours d'immersion au coeur de Marseille.")}
        </p>

        {/* --- COMPTE À REBOURS --- */}
        <div className="mb-10 w-full flex justify-center">
          {timeLeft === null ? (
            <div className="text-2xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600 animate-pulse uppercase tracking-widest text-center">
              {t("Le festival commence maintenant !")}
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-4 sm:gap-8 bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl px-6 py-4 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
              {/* Jours */}
              <div className="flex flex-col items-center">
                <span className="text-3xl md:text-4xl font-bold text-white tabular-nums tracking-tighter">
                  {String(timeLeft.days).padStart(2, '0')}
                </span>
                <span className="text-[10px] md:text-xs font-mono text-slate-400 uppercase tracking-widest mt-1">{t("Jours")}</span>
              </div>
              {/* Heures */}
              <div className="flex flex-col items-center relatives">
                <span className="text-3xl md:text-4xl font-bold text-white tabular-nums tracking-tighter">
                  {String(timeLeft.hours).padStart(2, '0')}
                </span>
                <span className="text-[10px] md:text-xs font-mono text-slate-400 uppercase tracking-widest mt-1">{t("Heures")}</span>
              </div>
              {/* Minutes */}
              <div className="flex flex-col items-center">
                <span className="text-3xl md:text-4xl font-bold text-white tabular-nums tracking-tighter">
                  {String(timeLeft.minutes).padStart(2, '0')}
                </span>
                <span className="text-[10px] md:text-xs font-mono text-slate-400 uppercase tracking-widest mt-1">{t("Min")}</span>
              </div>
              {/* Secondes */}
              <div className="flex flex-col items-center">
                <span className="text-3xl md:text-4xl font-bold text-orange-500 tabular-nums tracking-tighter w-12 text-center">
                  {String(timeLeft.seconds).padStart(2, '0')}
                </span>
                <span className="text-[10px] md:text-xs font-mono text-orange-500/80 uppercase tracking-widest mt-1">{t("Sec")}</span>
              </div>
            </div>
          )}
        </div>

        {/* Boutons */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto mb-16">
          <button
            onClick={handleParticipate}
            className="w-full sm:w-auto px-8 py-4 bg-orange-500 text-white font-bold rounded-full hover:bg-orange-600 hover:shadow-[0_0_20px_rgba(249,115,22,0.4)] transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{t("PARTICIPER MAINTENANT")}</span>
            <ArrowRight className="w-5 h-5" />
          </button>

          <button className="w-full sm:w-auto px-8 py-4 bg-black/30 border border-white/20 backdrop-blur-md rounded-full text-white font-medium hover:bg-white/10 hover:border-white/40 transition-all duration-300 flex items-center justify-center gap-2">
            <Info className="w-5 h-5" />
            <span>{t("En savoir plus")}</span>
          </button>
        </div>

      </div>
     
      {/* --- Bandeau du bas (Adapté pour plus de contraste) --- */}
      <div className="relative z-10 w-full mt-auto border-t border-white/10 bg-black/60 backdrop-blur-xl">
       {/* --- Section Info Ajoutée --- */}
      <div className="relative z-10 container mx-auto px-6 mt-10 mb-6 flex flex-col items-center text-center">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2 uppercase">
          {t("LE PROJET")} <span className="text-red-500">MARS.A.I</span>
        </h2>
        <p className="text-sm md:text-base text-slate-300 font-mono max-w-2xl">
          {t("UN ÉVÉNEMENT HYBRIDE UNIQUE EN EUROPE, RÉUNISSANT LES PLUS GRANDS EXPERTS DE L'IA ET DE LA CRÉATION CINÉMATOGRAPHIQUE.")}
        </p>
      </div>
        <div className="container mx-auto px-6 py-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Carte 1 */}
            <div className="flex flex-col gap-2 p-4 rounded-xl hover:bg-white/5 transition-colors">
              <h3 className="text-red-400 font-mono text-sm uppercase flex items-center gap-2">
                <Clock className="w-4 h-4" /> {t("Durée")}
              </h3>
              <p className="text-5xl font-bold text-white">{t("1 minute")}</p>
              <p className="text-xs text-slate-300">
                {t("FORMAT ULTRA-COURT")}<br />
                {t("POUR MAXIMISER")}<br />
                {t("L'IMPACT CREATIF.")}
              </p>
            </div>
            {/* Carte 2 */}
            <div className="flex flex-col gap-2 p-4 rounded-xl hover:bg-white/5 transition-colors">
              <h3 className="text-cyan-400 font-mono text-sm uppercase flex items-center gap-2">
                <Ticket className="w-4 h-4" /> {t("Accès")}
              </h3>
              <p className="text-2xl font-bold text-white">{t("GRATUIT")}</p>
              <p className="text-xs text-slate-300">{t("CONFERENCES ET")}<br />{t("WORKSHOPS")} <br>
              </br>{t("ACCESSIBLES A TOUS")}
              </p>
            </div>
            {/* Carte 3 */}
            <div className="flex flex-col gap-2 p-4 rounded-xl hover:bg-white/5 transition-colors">
              <h3 className="text-purple-400 font-mono text-sm uppercase flex items-center gap-2">
                <Users className="w-4 h-4" /> {t("Public")}
              </h3>
              <p className="text-2xl font-bold text-white">{t("POUR TOUS")}</p>
              <p className="text-xs text-slate-300">{t("PROFESSIONNELS")}, <br></br>{t("ETUDIANT ET CURIEUX")}</p>
            </div>
            {/* Carte 4 */}
            <div className="flex flex-col gap-2 p-4 rounded-xl hover:bg-white/5 transition-colors">
              <h3 className="text-pink-400 font-mono text-sm uppercase flex items-center gap-2">
                <Eye className="w-4 h-4" /> {t("Vision")}
              </h3>
              <p className="text-2xl font-bold text-white">{t("EXPERTISE")}</p>
              <p className="text-xs text-slate-300">{t("RENCONTREZ LES LEADERS")} <br></br>{t("MONDIAUX DE L'IA")}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
