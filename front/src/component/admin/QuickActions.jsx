import React from "react";
import { Link } from "react-router";
import { Plus, Users, Calendar, Mail, Zap, ArrowUpRight } from "lucide-react";
import { t } from "@i18n";

export default function QuickActions() {
  const actions = [
  { label: "Ajouter un film", icon: Plus, path: "/FilmForm", color: "#00f2ff" },
  { label: "Gérer utilisateurs", icon: Users, path: "/admin/users", color: "#22f2a2" },
  { label: "Configurer période", icon: Calendar, path: "/admin/selection-period", color: "#a855f7" },
  { label: "Newsletter", icon: Mail, path: "/admin/newsletters", color: "#f97316" }];


  return (
    <div className="h-full bg-[#09090b]/80 backdrop-blur-md rounded-2xl border border-white/10 p-6 flex flex-col">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-[#00f2ff]/10">
          <Zap className="w-5 h-5 text-[#00f2ff]" />
        </div>
        <h3 className="text-lg font-bold text-white uppercase tracking-wider">{t("Actions Rapides")}</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
        {actions.map((action, index) => {
          const Icon = action.icon;
          return (
            <Link
              key={index}
              to={action.path}
              className="group relative flex flex-col justify-between p-4 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] transition-all duration-300 hover:-translate-y-1">

              <div className="flex justify-between items-start">
                <div
                  className="p-2 rounded-lg transition-all duration-300 group-hover:scale-110"
                  style={{ backgroundColor: `${action.color}15` }}>

                  <Icon className="w-5 h-5" style={{ color: action.color }} />
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-600 group-hover:text-white transition-colors" />
              </div>
              
              <div className="mt-4">
                <span className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors">
                  {action.label}
                </span>
                <div
                  className="absolute bottom-0 left-4 right-4 h-[1px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: `linear-gradient(90deg, transparent, ${action.color}, transparent)` }} />

              </div>
            </Link>);

        })}
      </div>
    </div>);

}