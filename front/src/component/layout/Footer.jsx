import React from "react";
import { Twitter, Instagram, Linkedin, Mail } from "lucide-react";
import NewslettersLayout from "../newsletter/NewsletterLayout";
import { Link } from "react-router";
import { t } from "@i18n";

/**
 *  Footer du site avec informations de contact, liens et newsletter.
 *  Reurilisable sur toutes les pages.
 *  Refactorisé en 4 colonnes (Navigation, Compétition, Légal, Newsletter)
 * @returns 
 */
export default function Footer() {
  return (
    <footer className="w-full bg-black border-t border-white/10 pt-16 pb-8 text-white">
      <div className="container mx-auto px-6">
        
        {/* --- SECTION HAUTE (GRID 4 COLONNES) --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          
          {/* COLONNE 1 : NAVIGATION */}
          <div>
            <h4 className="font-bold mb-6 text-sm uppercase tracking-wider text-white border-l-2 border-orange-500 pl-3">
              {t("Navigation")}
            </h4>
            <ul className="space-y-3 text-slate-400 text-sm">
              <li>
                <Link to="/agenda" className="hover:text-orange-500 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-slate-600 rounded-full group-hover:bg-orange-500 transition-colors"></span>
                  {t("Programme")}
                </Link>
              </li>
              <li>
                <Link to="/films" className="hover:text-orange-500 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-slate-600 rounded-full group-hover:bg-orange-500 transition-colors"></span>
                  {t("Films en compétition")}
                </Link>
              </li>
              <li>
                <Link to="/jury" className="hover:text-orange-500 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-slate-600 rounded-full group-hover:bg-orange-500 transition-colors"></span>
                  {t("Jury")}
                </Link>
              </li>
              {/* Ajout d'autres liens de navigation ici si nécessaire */}
            </ul>
          </div>

          {/* Col 3 : Newsletter */}
          {/* COLONNE 2 : COMPÉTITION */}
          <div>
            <h4 className="font-bold mb-6 text-sm uppercase tracking-wider text-white border-l-2 border-orange-500 pl-3">
              {t("Compétition")}
            </h4>
            <ul className="space-y-3 text-slate-400 text-sm">
              <li>
                <Link to="/reglement" className="hover:text-orange-500 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-slate-600 rounded-full group-hover:bg-orange-500 transition-colors"></span>
                  {t("Règlement")}
                </Link>
              </li>
              <li>
                <Link to="/concept" className="hover:text-orange-500 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-slate-600 rounded-full group-hover:bg-orange-500 transition-colors"></span>
                  {t("Soumission")}
                </Link>
              </li>
              <li>
                <Link to="/winners" className="hover:text-orange-500 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-slate-600 rounded-full group-hover:bg-orange-500 transition-colors"></span>
                  {t("Prix")}
                </Link>
              </li>
            </ul>
          </div>

          {/* COLONNE 3 : LÉGAL & INFOS */}
          <div>
            <h4 className="font-bold mb-6 text-sm uppercase tracking-wider text-white border-l-2 border-orange-500 pl-3">
              {t("Légal & Infos")}
            </h4>
            <ul className="space-y-3 text-slate-400 text-sm">
              <li>
                <Link to="/faq" className="hover:text-orange-500 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-slate-600 rounded-full group-hover:bg-orange-500 transition-colors"></span>
                  {t("FAQ")}
                </Link>
              </li>
              <li>
                <Link to="/mentions-legales" className="hover:text-orange-500 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-slate-600 rounded-full group-hover:bg-orange-500 transition-colors"></span>
                  {t("Mentions légales")}
                </Link>
              </li>
              <li>
                <Link to="/confidentialite" className="hover:text-orange-500 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-slate-600 rounded-full group-hover:bg-orange-500 transition-colors"></span>
                  {t("Confidentialité")}
                </Link>
              </li>
               <li>
                <Link to="/presse" className="hover:text-orange-500 transition-colors flex items-center gap-2 group">
                  <span className="w-1 h-1 bg-slate-600 rounded-full group-hover:bg-orange-500 transition-colors"></span>
                  {t("Espace Presse")}
                </Link>
              </li>
            </ul>
          </div>

          {/* COLONNE 4 : NEWSLETTER & SOCIAL (BRAND) */}
          <div className="flex flex-col h-full">
            <h2 className="text-2xl font-black tracking-tighter mb-4">
              {t("MARS")}<span className="text-orange-500">{t(".AI")}</span>
            </h2>
            <p className="text-slate-500 text-sm mb-6 leading-relaxed">
              {t("Le premier festival international dédié au cinéma génératif et aux nouvelles narrations. Marseille, France.")}
            </p>
            
            {/* Newsletter Integration */}
            <div className="mb-6">
             <NewslettersLayout /> 
            </div>

            {/* Social Icons */}
            <div className="flex gap-4 mt-auto">
              <a href="#" className="p-2 bg-white/5 rounded-full hover:bg-orange-500 hover:text-white transition-all duration-300 border border-white/10 hover:border-orange-500/50">
                <Twitter size={16} />
              </a>
              <a href="#" className="p-2 bg-white/5 rounded-full hover:bg-orange-500 hover:text-white transition-all duration-300 border border-white/10 hover:border-orange-500/50">
                <Instagram size={16} />
              </a>
              <a href="#" className="p-2 bg-white/5 rounded-full hover:bg-orange-500 hover:text-white transition-all duration-300 border border-white/10 hover:border-orange-500/50">
                <Linkedin size={16} />
              </a>
              <a href="mailto:contact@marsai.com" className="p-2 bg-white/5 rounded-full hover:bg-orange-500 hover:text-white transition-all duration-300 border border-white/10 hover:border-orange-500/50">
                <Mail size={16} />
              </a>
            </div>
          </div>

        </div>

        {/* --- COPYRIGHT --- */}
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-slate-600">
          <p>{t("© 2026 Mars.AI Festival. Tous droits réservés.")}</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <span>{t("Designed in Marseille ☀️")}</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
