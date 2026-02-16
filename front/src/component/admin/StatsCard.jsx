import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

export default function StatsCard({ icon: IconComponent, label, value, trend, trendUp, color = "cyan" }) {
  // Configuration des palettes néons MarsIA
  const colorConfig = {
    cyan: { text: "#00f2ff", bg: "rgba(0, 242, 255, 0.1)", border: "rgba(0, 242, 255, 0.2)", shadow: "rgba(0, 242, 255, 0.4)" },
    green: { text: "#22f2a2", bg: "rgba(34, 242, 162, 0.1)", border: "rgba(34, 242, 162, 0.2)", shadow: "rgba(34, 242, 162, 0.4)" },
    purple: { text: "#a855f7", bg: "rgba(168, 85, 247, 0.1)", border: "rgba(168, 85, 247, 0.2)", shadow: "rgba(168, 85, 247, 0.4)" },
    orange: { text: "#f97316", bg: "rgba(249, 115, 22, 0.1)", border: "rgba(249, 115, 22, 0.2)", shadow: "rgba(249, 115, 22, 0.4)" },
  };

  const theme = colorConfig[color] || colorConfig.cyan;

  return (
    <div className="relative group overflow-hidden rounded-2xl bg-[#09090b] border border-white/5 hover:border-white/10 transition-all duration-300">
      {/* Background Glow Effect on Hover */}
      <div 
        className="absolute -right-10 -top-10 w-32 h-32 rounded-full blur-[60px] opacity-0 group-hover:opacity-40 transition-opacity duration-500 pointer-events-none"
        style={{ background: theme.text }}
      />

      <div className="p-6 relative z-10">
        <div className="flex justify-between items-start mb-4">
          {/* Icon Box */}
          <div 
            className="p-3 rounded-xl transition-colors duration-300"
            style={{ backgroundColor: theme.bg, border: `1px solid ${theme.border}` }}
          >
            <IconComponent 
              className="w-6 h-6" 
              style={{ color: theme.text, filter: `drop-shadow(0 0 5px ${theme.shadow})` }} 
              strokeWidth={1.5} 
            />
          </div>
          
          {/* Trend Badge */}
          {trend && (
            <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full border ${
              trendUp 
                ? "bg-green-500/10 text-[#22f2a2] border-green-500/20" 
                : "bg-orange-500/10 text-[#f97316] border-orange-500/20"
            }`}>
              {trendUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              <span>{trend}</span>
            </div>
          )}
        </div>

        {/* Value & Label */}
        <div className="space-y-1">
          <h3 className="text-3xl font-bold text-white tracking-tight font-sans">
            {value}
          </h3>
          <p className="text-xs uppercase tracking-widest text-slate-400 font-medium">
            {label}
          </p>
        </div>
      </div>
      
      {/* Bottom Progress Line */}
      <div className="absolute bottom-0 left-0 w-full h-[2px] bg-white/5">
        <div 
          className="h-full transition-all duration-1000 group-hover:w-full w-1/3"
          style={{ background: theme.text, boxShadow: `0 0 10px ${theme.text}` }}
        />
      </div>
    </div>
  );
}