import React, { useEffect } from "react";
import Navbar from "../component/layout/Navbar";
import Footer from "../component/layout/Footer";
import { t } from "@i18n";

export default function Confidentialite() {
  
  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-orange-500/30">
      <Navbar />

      <main className="pt-32 pb-24 relative overflow-hidden">
        {/* Background elements */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-orange-600/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="container mx-auto px-6 max-w-4xl">
          
          <h1 className="text-4xl md:text-5xl font-black mb-12 tracking-tighter uppercase">
            {t("Politique de")} <span className="text-orange-500">{t("Confidentialité")}</span>
          </h1>

          <div className="space-y-12 text-slate-300 leading-relaxed">
            
            {/* Intro */}
            <section className="bg-white/5 p-8 rounded-2xl border border-white/10">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                <span className="w-1 h-8 bg-orange-500 rounded-full"></span>
                {t("Données personnelles")}
              </h2>
              <p className="mb-4">
                {t("Les « données personnelles » désignent toutes les informations vous concernant en tant que personne physique que vous nous fournirez volontairement en vous inscrivant sur www.mobilefilmfestival.com. Les données personnelles dont nous parlons ici correspondent aux « données nominatives ».")}
              </p>
              <p className="italic text-slate-400">
                {t("Le site n’utilise pas de cookie.")}
              </p>
            </section>

            {/* Types de données */}
            <section className="bg-white/5 p-8 rounded-2xl border border-white/10">
              <h3 className="text-xl font-bold text-white mb-4 text-orange-400">{t("Types de données collectées")}</h3>
              
              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-white mb-2">{t("Données nominatives")}</h4>
                  <p>
                    {t("Il s’agit des informations personnelles que vous nous fournissez lorsque vous vous inscrivez. Pour ouvrir un compte, nous vous demandons notamment de décliner votre identité (nom, prénom, adresse, adresse e-mail, etc.). Ces données nominatives sont strictement réservées à l’Utilisateur Enregistré concerné et sont inaccessibles aux autres internautes.")}
                  </p>
                </div>
                
                <div>
                  <h4 className="font-bold text-white mb-2">{t("Données d’identification électronique")}</h4>
                  <p>
                    {t("Il s’agit des informations créées lors de votre inscription. Elles correspondent à votre pseudo, votre email et votre mot de passe.")}
                  </p>
                </div>
              </div>
            </section>

            {/* Partage */}
            <section className="bg-white/5 p-8 rounded-2xl border border-white/10">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                <span className="w-1 h-8 bg-orange-500 rounded-full"></span>
                {t("Partage et transfert des données")}
              </h2>
              <p className="mb-4">{t("En aucun cas, vos données personnelles ne sont divulguées, excepté dans les cas suivants :")}</p>
              <ul className="list-disc pl-6 space-y-2 text-slate-400">
                <li>{t("Lorsque vous nous avez donné votre accord préalable pour le partage de ces informations (par exemple, pour des opérations de marketing direct).")}</li>
                <li>{t("Lorsque nous devons partager ces informations avec les fournisseurs, prestataires et notamment nos prestataires techniques, vendeurs, acheteurs, pour vous permettre d’utiliser le produit ou vous fournir le service que vous avez demandé.")}</li>
                <li>{t("Lorsque nous y sommes contraints par une autorité judiciaire ou par la loi.")}</li>
              </ul>
            </section>

            {/* Conservation */}
            <section className="bg-white/5 p-8 rounded-2xl border border-white/10">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                <span className="w-1 h-8 bg-orange-500 rounded-full"></span>
                {t("Conservation des données")}
              </h2>
              <p>{t("Vos données personnelles ne sont pas conservées plus de deux ans.")}</p>
            </section>

            {/* Droits */}
            <section className="bg-white/5 p-8 rounded-2xl border border-white/10">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                <span className="w-1 h-8 bg-orange-500 rounded-full"></span>
                {t("Droits d’accès, de modification et de suppression")}
              </h2>
              <p className="mb-4">
                {t("Vous disposez d’un droit général d’accès, de rectification et de suppression de l’ensemble des données personnelles vous concernant qui ont été collectées au titre de votre inscription.")}
              </p>
              <p>
                {t("Vous pouvez modifier à tout moment vos données personnelles en écrivant par e-mail à :")} <a href="mailto:info@mobilevent.com" className="text-orange-500 hover:text-white transition-colors">info@mobilevent.com</a>.
              </p>
            </section>

            {/* Sécurité */}
            <section className="bg-white/5 p-8 rounded-2xl border border-white/10">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                <span className="w-1 h-8 bg-green-500 rounded-full"></span>
                {t("Sécurité")}
              </h2>
              <p>
                {t("Le site fait ses meilleurs efforts pour protéger vos données personnelles contre toute forme de dommage, perte, détournement, intrusion, divulgation, altération ou destruction.")}
              </p>
            </section>

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
