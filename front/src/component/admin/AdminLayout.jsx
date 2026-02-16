import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import BlurText from "../reactbits/BlurText";
import {
  LayoutDashboard,
  Calendar,
  Film,
  Users,
  Handshake,
  Mail,
  Home,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Rocket,
  Satellite } from
"lucide-react";
import "./admin.css";

/**
 * Layout principal pour le dashboard admin - MarsIA Theme
 * Centre de contrôle de mission avec style futuriste
 */
import { t } from "@i18n";
export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Menu de navigation admin avec icônes Lucide
  const menuItems = [
  {
    path: "/admin/dashboard",
    label: "Tableau de bord",
    icon: LayoutDashboard
  },
  {
    path: "/admin/selection-period",
    label: "Période de sélection",
    icon: Calendar
  },
  {
    path: "/admin/films",
    label: "Films",
    icon: Film
  },
  {
    path: "/admin/users",
    label: "Utilisateurs",
    icon: Users
  },
  {
    path: "/admin/partners",
    label: "Partenaires",
    icon: Handshake
  },
  {
    path: "/admin/newsletters",
    label: "Newsletters",
    icon: Mail
  }];


  // Vérifie si un lien est actif
  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.removeItem("marsai_user_id");
    localStorage.removeItem("marsai_user_role");
    navigate("/login");
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(max-width: 1024px)");
    const update = () => {
      setIsMobile(media.matches);
      if (media.matches) setSidebarOpen(false);
    };
    update();
    if (media.addEventListener) {
      media.addEventListener("change", update);
      return () => media.removeEventListener("change", update);
    }
    media.addListener(update);
    return () => media.removeListener(update);
  }, []);

  return (
    <div className="flex min-h-screen bg-[#0a0c11]">
      {/* Sidebar - MarsIA Style */}
      <aside
        className={`${
        sidebarOpen ? "w-72" : "w-20"} marsia-sidebar relative transition-all duration-500 ease-out flex flex-col ${

        isMobile ? "marsia-sidebar-mobile" : ""} ${
        isMobile && !sidebarOpen ? "marsia-sidebar-mobile-closed" : ""}`}>

        {/* Ambient glow effect */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#00f2ff]/5 via-transparent to-[#a855f7]/5 pointer-events-none" />
        
        {/* Header Sidebar */}
        <div className="relative p-5 border-b border-white/10 flex items-center justify-between">
          {sidebarOpen &&
          <div className="flex items-center gap-3">
              <div className="marsia-logo-container">
                <Rocket className="w-6 h-6 text-[#FF9FFC]" />
              </div>
              <div className="overflow-hidden">
                <BlurText
                text="MARSIA"
                delay={150}
                animateBy="letters"
                direction="bottom"
                className="marsia-logo-text text-lg tracking-[0.3em]" />

                <p className="text-[10px] text-[#64748b] tracking-[0.2em] uppercase">{t("Dashboard Admin")}</p>
              </div>
            </div>
          }
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="marsia-sidebar-toggle p-2 rounded-lg transition-all duration-300"
            aria-label={sidebarOpen ? t("Réduire le menu") : t("Agrandir le menu")}>

            {sidebarOpen ?
            <ChevronLeft className="w-5 h-5 text-[#94a3b8]" /> :

            <ChevronRight className="w-5 h-5 text-[#94a3b8]" />
            }
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 relative z-10">
          <ul className="space-y-1">
            {menuItems.map((item, index) => {
              const IconComponent = item.icon;
              const active = isActive(item.path);
              return (
                <li key={item.path} style={{ animationDelay: `${index * 50}ms` }} className="marsia-nav-item">
                  <Link
                    to={item.path}
                    className={`marsia-nav-link flex items-center p-3 rounded-xl transition-all duration-300 group ${
                    active ?
                    "marsia-nav-active" :
                    "hover:bg-white/5"}`
                    }>

                    <div className={`marsia-icon-container ${active ? 'marsia-icon-active' : ''}`}>
                      <IconComponent
                        className={`w-5 h-5 transition-all duration-300 ${
                        active ?
                        "text-[#00f2ff]" :
                        "text-[#64748b] group-hover:text-[#94a3b8]"}`
                        }
                        strokeWidth={1.5} />

                    </div>
                    {sidebarOpen &&
                      <span className={`ml-3 text-sm font-medium tracking-wide transition-colors duration-300 ${
                    active ? "text-[#f1f5f9]" : "text-[#94a3b8] group-hover:text-[#f1f5f9]"}`
                    }>
                        {t(item.label)}
                      </span>
                    }
                    {active && sidebarOpen &&
                    <div className="ml-auto">
                        <div className="w-2 h-2 rounded-full bg-[#00f2ff] marsia-status-dot" />
                      </div>
                    }
                  </Link>
                </li>);

            })}
          </ul>
        </nav>

        {/* System Status */}
        {sidebarOpen &&
        <div className="px-4 py-3 mx-4 mb-4 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="flex items-center gap-2 mb-2">
              <Satellite className="w-4 h-4 text-[#22f2a2]" />
              <span className="text-[10px] text-[#64748b] uppercase tracking-widest">{t("System Status")}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#22f2a2] animate-pulse" />
              <span className="text-xs text-[#22f2a2]">{t("Tous syst\xE8mes op\xE9rationnels")}</span>
            </div>
          </div>
        }

        {/* Footer Sidebar */}
        <div className="relative p-4 border-t border-white/10">
          <Link
            to="/"
            className="marsia-nav-link flex items-center p-3 rounded-xl hover:bg-white/5 text-[#94a3b8] transition-all duration-300 group">

            <div className="marsia-icon-container">
              <Home className="w-5 h-5 text-[#64748b] group-hover:text-[#00f2ff] transition-colors" strokeWidth={1.5} />
            </div>
            {sidebarOpen && <span className="ml-3 text-sm group-hover:text-[#f1f5f9] transition-colors">{t("Retour au site")}</span>}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 marsia-nav-link flex w-full items-center p-3 rounded-xl hover:bg-red-500/10 text-[#94a3b8] transition-all duration-300 group">

            <div className="marsia-icon-container">
              <LogOut className="w-5 h-5 text-[#64748b] group-hover:text-[#ef4444] transition-colors" strokeWidth={1.5} />
            </div>
            {sidebarOpen && <span className="ml-3 text-sm group-hover:text-[#ef4444] transition-colors">{t("D\xE9connexion")}</span>}
          </button>
        </div>

        {/* Bottom glow */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#a855f7]/10 to-transparent pointer-events-none" />
      </aside>

      {isMobile && sidebarOpen ?
      <button
        type="button"
        aria-label={t("Fermer le menu")}
        className="marsia-sidebar-backdrop"
        onClick={() => setSidebarOpen(false)} /> :

      null}

      {/* Contenu principal - MarsIA Background */}
      <main className="flex-1 overflow-auto marsia-main-content">
        {/* Scanline overlay */}
        <div className="marsia-scanlines pointer-events-none" />
        {isMobile ?
        <button
          type="button"
          onClick={() => setSidebarOpen((prev) => !prev)}
          className="marsia-mobile-toggle"
          aria-label={sidebarOpen ? t("Fermer le menu") : t("Ouvrir le menu")}>

            {sidebarOpen ?
          <X className="h-5 w-5 text-[#0a0c11]" strokeWidth={2.5} /> :

          <Menu className="h-5 w-5 text-[#0a0c11]" strokeWidth={2.5} />
          }
          </button> :
        null}
        {children}
      </main>
    </div>);

}
