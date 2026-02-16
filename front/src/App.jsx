import { BrowserRouter, Route, Routes, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { Toaster } from "react-hot-toast";


import Register from "./Register";
import Login from "./Login";
import FilmForm from "./pages/FilmForm/FilmForm";
import Header from "./pages/FilmForm/Header";
import JuryScreeningPage from "./pages/JuryScreeningPage";
import ComiteDashboard from "./ComiteDashboard";
import DirectorNotifications from "./pages/DirectorNotifications";
import AdminJuryDistribution from "./pages/AdminJuryDistribution";
import AdminPlaceholder from "./pages/AdminPlaceholder";
import DashboardRealisateur from "./pages/DashboardRealisateur";
import Navbar from "./component/layout/Navbar";
import SpaceBackground from "./component/layout/SpaceBackground"; // Fond étoilé animé pour toute la vitrine  
import FilmsCatalog from "./pages/FilmsCatalog";
import FilmDetail from "./pages/FilmDetail";    
import Winners from "./pages/Winners";
import CookieConsent from "./component/sharedComponent/ui/CookiesConsent";
import FAQ from "./pages/FAQ";
import MentionsLegales from "./pages/MentionsLegales";
import Confidentialite from "./pages/Confidentialite";


// Import de la Page d'Accueil (Vitrine)
import Home from "./pages/Home";

// Imports des composants Admin redesignés
import Dashboard from "./component/admin/Dashboard";
import SelectionPeriodPage from "./component/admin/SelectionPeriodPage";
import NewsletterPage from "./component/admin/NewsletterPage";
import Explore from "./pages/Explore";
import LanguageSwitch from "./component/layout/LanguageSwitch";

const PUBLIC_CHROME_PATHS = new Set([
  "/",
  "/films",
  "/winners",
  "/register",
  "/login",
  "/ex",
]);

function AppShell() {
  const location = useLocation();
  const { i18n, t } = useTranslation();
  const normalizedPath = (location.pathname || "").toLowerCase();
  const isFilmDetailPath = normalizedPath.startsWith("/film/");
  const isPublicChromePath =
    PUBLIC_CHROME_PATHS.has(normalizedPath) || isFilmDetailPath;

  useEffect(() => {
    if (normalizedPath !== "/ex") return undefined;

    const applyLegacyTranslations = () => {
      const translated = t("Valider");
      const buttons = document.querySelectorAll("button");
      buttons.forEach((button) => {
        const label = button.textContent?.trim();
        if (/^(Valider|Submit)$/i.test(label || "")) {
          button.textContent = translated;
        }
      });
    };

    

    const timers = [0, 60, 180, 400].map((delay) =>
      window.setTimeout(applyLegacyTranslations, delay)
    );

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [normalizedPath, i18n.resolvedLanguage, t]);

  return (
    <div className="font-jakarta">
      <div className="fixed top-24 right-6 z-[60]">
        <LanguageSwitch />
      </div>
      <Navbar />
      <CookieConsent />
      {isPublicChromePath ? <SpaceBackground /> : null}

      <div className={isPublicChromePath ? "" : "pt-24"}>
        <Routes key={i18n.resolvedLanguage || i18n.language}>
          {/* --- ROUTE PRINCIPALE (VITRINE) --- */}
          <Route path="/" element={<Home />} />

        {/* Routes Publiques & Auth */}
        <Route path="register" element={<Register />} />
        <Route path="login" element={<Login />} />
        <Route path="faq" element={<FAQ />} />
        <Route path="mentions-legales" element={<MentionsLegales />} />
        <Route path="confidentialite" element={<Confidentialite />} />
        
        {/* Route de Test (Jury) */}
        <Route path="test" element={<JuryScreeningPage />} />
        
        {/* Routes Opérationnelles */}
        <Route path="/FilmForm" element={<FilmForm />} />
        <Route path="/comite" element={<ComiteDashboard />} />
        <Route path="/ex" element={<Explore/>}/>
        <Route path="/films" element={<FilmsCatalog />} />
        <Route path="/film/:id" element={<FilmDetail />} />
        <Route path="/films/:id" element={<FilmDetail />} />
        <Route path="/winners" element={<Winners />} />

        {/* --- ESPACE ADMIN --- */}
        <Route path="/admin/dashboard" element={<Dashboard />} />
        <Route path="/admin/selection-period" element={<SelectionPeriodPage />} />
        <Route path="/admin/jury" element={<AdminJuryDistribution />} />
        
        {/* Placeholders Admin */}
        <Route path="/admin/users" element={<AdminPlaceholder />} />
        <Route path="/admin/newsletters" element={<NewsletterPage />} />
        <Route path="/admin/films" element={<Dashboard />} />
        <Route path="/admin/results" element={<AdminPlaceholder />} />
        <Route path="/admin/events" element={<AdminPlaceholder />} />
        <Route path="/admin/settings" element={<AdminPlaceholder />} />

          {/* --- ESPACE RÉALISATEUR --- */}
          <Route path="/director" element={<DashboardRealisateur />} />
          <Route path="/director/notifications" element={<DirectorNotifications />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  useTranslation();

  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
