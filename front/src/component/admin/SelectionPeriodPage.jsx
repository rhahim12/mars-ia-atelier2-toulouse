import React from "react";
import AdminLayout from "./AdminLayout";
import SelectionPeriodAdmin from "./SelectionPeriodAdmin";
import { Calendar, Info, AlertTriangle, CheckCircle, History, Clock, FileText } from "lucide-react";

/**
 * Page dédiée à la gestion de la période de sélection - MarsIA Theme
 */
import { t } from "@i18n";
export default function SelectionPeriodPage() {
  return (
    <AdminLayout>
      <div className="min-h-screen bg-[#050505] text-slate-200 font-sans selection:bg-purple-500/30">
        
        {/* Conteneur Principal */}
        <div className="px-6 pt-8 pb-12 lg:px-8 max-w-[1600px] mx-auto">

          {/* Header - Style MarsIA */}
          <div className="flex flex-col gap-2 mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded bg-purple-500/10 border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.3)]">
                <Calendar className="w-6 h-6 text-[#a855f7]" strokeWidth={2} />
              </div>
              <h1 className="text-3xl lg:text-4xl font-black text-white uppercase tracking-widest leading-none">
                {t("P\xE9riode de S\xE9lection")}
              </h1>
            </div>
            <p className="text-slate-500 font-mono text-sm pl-[3.25rem]">
              {t(":: CONFIG_TIMELINE // STATUS_CHECK")}
            </p>
          </div>

          {/* Layout Principal : Gestion (Gauche) + Info (Droite) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
            
            {/* Colonne Gauche : Le composant de contrôle (que je t'ai donné avant) */}
            <div className="lg:col-span-7 xl:col-span-8">
              <SelectionPeriodAdmin />
            </div>

            {/* Colonne Droite : Panneau d'Information Style HUD */}
            <div className="lg:col-span-5 xl:col-span-4 flex flex-col h-full">
              <div className="bg-[#09090b]/80 backdrop-blur-md rounded-2xl border border-white/10 p-6 h-full">
                <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                  <Info className="w-5 h-5 text-blue-400" />
                  <h3 className="text-lg font-bold text-white uppercase tracking-wide">
                    {t("Guide Op\xE9rationnel")}
                  </h3>
                </div>
                
                <div className="space-y-4">
                  {/* Info Block */}
                  <div className="group p-4 rounded-xl bg-blue-500/[0.03] border border-blue-500/20 hover:bg-blue-500/[0.08] transition-colors relative overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" />
                    <div className="flex items-start gap-3">
                      <FileText className="w-5 h-5 text-blue-400 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-blue-400 text-sm uppercase mb-1">{t("D\xE9finition")}</h4>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {t("La fen\xEAtre temporelle stricte durant laquelle les r\xE9alisateurs peuvent uploader leurs m\xE9trages dans la base de donn\xE9es.")}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Warning Block */}
                  <div className="group p-4 rounded-xl bg-orange-500/[0.03] border border-orange-500/20 hover:bg-orange-500/[0.08] transition-colors relative overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-orange-500" />
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-orange-400 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-orange-400 text-sm uppercase mb-1">{t("Restriction Critique")}</h4>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {t("Une fois verrouill\xE9e (")}<span className="text-orange-400 font-mono">{t("LOCKED")}</span>{t("), aucune injection de donn\xE9es n'est possible.")}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Status Block */}
                  <div className="group p-4 rounded-xl bg-green-500/[0.03] border border-green-500/20 hover:bg-green-500/[0.08] transition-colors relative overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-green-500" />
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-green-400 text-sm uppercase mb-1">{t("\xC9tat Actuel")}</h4>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {t("Le portail est")} <strong className="text-green-400">{t("ACTIF")}</strong>{t(". Assurez-vous que la communication aux participants est synchronis\xE9e.")}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Historique - Table Design System */}
          <div className="bg-[#09090b]/80 backdrop-blur-md rounded-2xl border border-white/10 p-6 overflow-hidden">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-white/5">
                <History className="w-5 h-5 text-[#00f2ff]" strokeWidth={2} />
              </div>
              <h3 className="text-lg font-bold text-white uppercase tracking-wide">
                {t("Archives du Protocole")}
              </h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-4 px-4 text-xs font-mono text-[#00f2ff] uppercase tracking-widest">{t("\xC9dition")}</th>
                    <th className="text-left py-4 px-4 text-xs font-mono text-slate-500 uppercase tracking-widest">{t("Ouverture")}</th>
                    <th className="text-left py-4 px-4 text-xs font-mono text-slate-500 uppercase tracking-widest">{t("Fermeture")}</th>
                    <th className="text-left py-4 px-4 text-xs font-mono text-[#00f2ff] uppercase tracking-widest">{t("Volume (Films)")}</th>
                    <th className="text-left py-4 px-4 text-xs font-mono text-slate-500 uppercase tracking-widest">{t("\xC9tat")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  
                  {/* Row 1 - Active */}
                  <tr className="group hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-4">
                      <span className="text-white font-bold bg-white/10 px-2 py-1 rounded text-sm">{t("2026")}</span>
                    </td>
                    <td className="py-4 px-4 text-slate-300 font-mono text-sm">{t("10 Jan 2026")}</td>
                    <td className="py-4 px-4 text-slate-300 font-mono text-sm">{t("10 F\xE9v 2026")}</td>
                    <td className="py-4 px-4">
                      <span className="text-[#00f2ff] font-bold text-lg drop-shadow-[0_0_8px_rgba(0,242,255,0.5)]">{t("156")}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-green-500/10 text-green-400 border border-green-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        {t("EN COURS")}
                      </span>
                    </td>
                  </tr>

                  {/* Row 2 - Past */}
                  <tr className="group hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-4">
                      <span className="text-slate-500 font-medium px-2 py-1 rounded text-sm">{t("2025")}</span>
                    </td>
                    <td className="py-4 px-4 text-slate-500 font-mono text-sm">{t("15 Jan 2025")}</td>
                    <td className="py-4 px-4 text-slate-500 font-mono text-sm">{t("15 F\xE9v 2025")}</td>
                    <td className="py-4 px-4">
                      <span className="text-purple-400 font-bold text-lg">{t("132")}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-white/5 text-slate-500 border border-white/10">
                        <Clock className="w-3 h-3" />
                        {t("TERMIN\xC9E")}
                      </span>
                    </td>
                  </tr>

                  {/* Row 3 - Past */}
                  <tr className="group hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-4">
                      <span className="text-slate-500 font-medium px-2 py-1 rounded text-sm">{t("2024")}</span>
                    </td>
                    <td className="py-4 px-4 text-slate-500 font-mono text-sm">{t("10 Jan 2024")}</td>
                    <td className="py-4 px-4 text-slate-500 font-mono text-sm">{t("10 F\xE9v 2024")}</td>
                    <td className="py-4 px-4">
                      <span className="text-blue-400 font-bold text-lg">{t("98")}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-white/5 text-slate-500 border border-white/10">
                        <Clock className="w-3 h-3" />
                        {t("TERMIN\xC9E")}
                      </span>
                    </td>
                  </tr>

                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>);

}