import React from "react";
import { Film, User, MessageSquare, Handshake, CheckCircle, Activity } from "lucide-react";
import { t } from "@i18n";

export default function RecentActivity() {
  const activities = [
  { id: 1, type: "film", message: "Nouveau film soumis : 'La Vie en Rose'", time: "05 min" },
  { id: 2, type: "user", message: "Nouvel utilisateur inscrit : Jean Dupont", time: "15 min" },
  { id: 3, type: "comment", message: "Nouveau commentaire sur 'Le Grand Voyage'", time: "30 min" },
  { id: 4, type: "partner", message: "Partenaire ajouté : Canal+", time: "1h 12" },
  { id: 5, type: "success", message: "Film validé : 'Horizons Lointains'", time: "2h 05" }];


  const getIcon = (type) => {
    switch (type) {
      case 'film':return { icon: Film, color: "text-cyan-400", bg: "bg-cyan-400/10" };
      case 'user':return { icon: User, color: "text-purple-400", bg: "bg-purple-400/10" };
      case 'comment':return { icon: MessageSquare, color: "text-blue-400", bg: "bg-blue-400/10" };
      case 'success':return { icon: CheckCircle, color: "text-green-400", bg: "bg-green-400/10" };
      default:return { icon: Handshake, color: "text-orange-400", bg: "bg-orange-400/10" };
    }
  };

  return (
    <div className="h-full bg-[#09090b]/80 backdrop-blur-md rounded-2xl border border-white/10 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-500/10">
            <Activity className="w-5 h-5 text-indigo-400" />
          </div>
          <h3 className="text-lg font-bold text-white uppercase tracking-wider">{t("Logs Syst\xE8me")}</h3>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
          </span>
          <span className="text-xs font-mono text-green-400">{t("ONLINE")}</span>
        </div>
      </div>

      <div className="space-y-4">
        {activities.map((item, idx) => {
          const Style = getIcon(item.type);
          const Icon = Style.icon;
          return (
            <div key={item.id} className="group flex items-start gap-4 p-3 rounded-xl hover:bg-white/[0.03] transition-colors border border-transparent hover:border-white/5">
              <div className={`mt-1 p-2 rounded-lg ${Style.bg} ${Style.color} ring-1 ring-inset ring-white/5`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-300 group-hover:text-white transition-colors truncate">
                  {item.message}
                </p>
                <p className="text-xs font-mono text-slate-500 mt-1">
                  {t("T-")}{item.time}
                </p>
              </div>
            </div>);

        })}
      </div>
    </div>);

}