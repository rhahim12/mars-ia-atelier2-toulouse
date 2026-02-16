import React, { useState, useEffect } from "react";
import { RefreshCw, Lock, Unlock, Calendar, Clock, AlertTriangle } from "lucide-react";
import { t } from "@i18n";

export default function SelectionPeriodAdmin() {
  const [loading, setLoading] = useState(false);
  const [period, setPeriod] = useState(null);

  // Données mock
  const fakePeriod = {
    startDate: "2026-01-10T09:00:00Z",
    endDate: "2026-02-10T23:59:59Z",
    isLocked: false
  };

  function fetchPeriod() {
    setLoading(true);
    setTimeout(() => {
      setPeriod(fakePeriod);
      setLoading(false);
    }, 1000);
  }

  useEffect(() => {
    fetchPeriod();
  }, []);

  const getTimeRemaining = () => {
    if (!period) return null;
    const end = new Date(period.endDate);
    const now = new Date();
    const diff = end - now;
    if (diff <= 0) return "Terminée";
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    return `${days} Jours Restants`;
  };

  return (
    <div className="bg-[#09090b]/80 backdrop-blur-md rounded-2xl border border-white/10 p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/10 blur-[50px] pointer-events-none" />

      <div className="flex items-center justify-between mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20">
            <Calendar className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white uppercase tracking-wide">{t("P\xE9riode de S\xE9lection")}</h2>
            <p className="text-xs text-slate-500 font-mono">{t("STATUS :")} {loading ? t("SYNC...") : t("ACTIVE")}</p>
          </div>
        </div>
        
        <button
          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all active:scale-95"
          onClick={fetchPeriod}
          disabled={loading}>

          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>
      
      {period && !loading &&
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
          {/* Status Card */}
          <div className={`p-4 rounded-xl border flex items-center gap-4 ${
        period.isLocked ?
        'bg-red-500/5 border-red-500/20' :
        'bg-green-500/5 border-green-500/20'}`
        }>
            <div className={`p-3 rounded-lg ${period.isLocked ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
              {period.isLocked ? <Lock className="w-6 h-6" /> : <Unlock className="w-6 h-6" />}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-1">{t("\xC9tat du syst\xE8me")}</p>
              <p className={`text-lg font-bold ${period.isLocked ? 'text-red-400' : 'text-green-400'}`}>
                {period.isLocked ? t("VERROUILL\xC9") : t("OUVERT")}
              </p>
            </div>
          </div>

          {/* Time Card */}
          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 flex flex-col justify-center">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-mono text-slate-500">{t("DEADLINE")}</span>
              <Clock className="w-4 h-4 text-purple-400" />
            </div>
            <p className="text-xl font-bold text-white tracking-tight">
              {getTimeRemaining()}
            </p>
            <div className="w-full bg-white/10 h-1 mt-3 rounded-full overflow-hidden">
              <div className="h-full bg-purple-500 w-[75%] shadow-[0_0_10px_#a855f7]" />
            </div>
          </div>
        </div>
      }
    </div>);

}