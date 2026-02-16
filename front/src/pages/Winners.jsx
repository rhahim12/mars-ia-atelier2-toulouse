import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Trophy, Award, Star, Play, ArrowRight } from "lucide-react";
import Footer from "../component/layout/Footer";
import { toCompetitionFilm } from "../utils/competitionFilms";

const toTimestamp = (value) => {
  if (!value) return 0;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.getTime() : 0;
};

export default function Winners() {
  const [films, setFilms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const loadSelectedFilms = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch("/api/films/selected", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const payload = await response.json();
        const selectedFilms = (Array.isArray(payload) ? payload : payload.items || []).map(
          toCompetitionFilm
        );
        setFilms(selectedFilms);
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || "Erreur lors du chargement du palmarès.");
        setFilms([]);
      } finally {
        setLoading(false);
      }
    };

    loadSelectedFilms();
    return () => controller.abort();
  }, []);

  const rankedFilms = useMemo(() => {
    return [...films].sort((a, b) => {
      const viewA = Number(a.view_count ?? 0);
      const viewB = Number(b.view_count ?? 0);
      if (viewA !== viewB) return viewB - viewA;

      const updatedA = toTimestamp(a.updated_at || a.created_at);
      const updatedB = toTimestamp(b.updated_at || b.created_at);
      return updatedB - updatedA;
    });
  }, [films]);

  const grandPrix = rankedFilms[0];
  const otherWinners = rankedFilms.slice(1);

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans pt-24">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/10 border border-yellow-500/20 mb-6">
            <Trophy className="w-4 h-4 text-yellow-500" />
            <span className="text-yellow-500 text-xs font-bold uppercase tracking-widest">
              Palmarès 2026
            </span>
          </div>
          <h1 className="text-4xl md:text-7xl font-black uppercase tracking-tighter mb-4">
            Les Grands <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500">
              Vainqueurs
            </span>
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Films sélectionnés classés selon leur audience et leur activité récente.
          </p>
        </div>

        {error ? (
          <div className="mb-8 rounded-xl border border-red-500/30 bg-red-950/20 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-12 text-center text-slate-300 mb-16">
            Chargement du palmarès...
          </div>
        ) : null}

        {!loading && !grandPrix ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-12 text-center text-slate-300 mb-16">
            Aucun film sélectionné disponible pour afficher le palmarès.
          </div>
        ) : null}

        {grandPrix ? (
          <div className="relative w-full rounded-3xl overflow-hidden border border-yellow-500/30 shadow-[0_0_50px_rgba(234,179,8,0.2)] mb-24 group">
            <div className="absolute inset-0">
              <img
                src={grandPrix.posterUrl}
                alt=""
                className="w-full h-full object-cover opacity-40 blur-sm scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent" />
            </div>

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 p-8 md:p-16 items-center">
              <div>
                <div className="flex items-center gap-2 mb-4 text-yellow-400">
                  <Star className="w-6 h-6 fill-yellow-400 animate-pulse" />
                  <span className="font-black text-xl tracking-widest uppercase">
                    Grand Prix Mars.AI
                  </span>
                </div>

                <h2 className="text-5xl md:text-6xl font-black text-white mb-6 uppercase leading-none">
                  {grandPrix.title}
                </h2>

                <p className="text-xl text-slate-300 mb-8 leading-relaxed">{grandPrix.synopsisText}</p>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Link
                    to={`/film/${grandPrix.id}`}
                    className="px-8 py-4 bg-yellow-500 text-black font-bold rounded-full hover:bg-yellow-400 transition-colors flex items-center justify-center gap-2"
                  >
                    <Play className="w-5 h-5 fill-black" />
                    Voir le film
                  </Link>
                  <div className="flex items-center gap-3 px-6 py-4 rounded-full bg-white/5 border border-white/10">
                    <span className="font-bold text-sm">Par {grandPrix.directorName}</span>
                  </div>
                </div>
              </div>

              <div className="hidden lg:block relative aspect-video rounded-xl overflow-hidden border border-white/10 shadow-2xl rotate-3 group-hover:rotate-0 transition-transform duration-500">
                <img src={grandPrix.posterUrl} alt={grandPrix.title} className="w-full h-full object-cover" />
                <div className="absolute top-4 right-4 w-20 h-20 bg-yellow-500 rounded-full flex items-center justify-center shadow-lg">
                  <Trophy className="w-10 h-10 text-black" />
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {otherWinners.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-24">
            {otherWinners.map((film, index) => (
              <Link
                key={film.id}
                to={`/film/${film.id}`}
                className="group relative p-1 rounded-3xl bg-gradient-to-br from-white/10 to-white/0 hover:from-orange-500/50 transition-all duration-300"
              >
                <div className="relative h-full bg-[#09090b] rounded-[22px] p-6 flex flex-col md:flex-row gap-6 overflow-hidden">
                  <div className="w-full md:w-48 h-32 rounded-xl overflow-hidden flex-shrink-0 relative">
                    <img
                      src={film.posterUrl}
                      alt={film.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                  </div>

                  <div className="flex flex-col justify-center">
                    <div className="flex items-center gap-2 mb-2">
                      <Award className="w-4 h-4 text-orange-400" />
                      <span className="text-xs font-bold text-orange-400 uppercase tracking-wider">
                        {index === 0 ? "Prix de la Technique" : "Prix du Public"}
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-orange-500 transition-colors">
                      {film.title}
                    </h3>
                    <p className="text-sm text-slate-500 mb-4">de {film.directorName}</p>

                    <div className="flex items-center gap-2 text-sm font-bold text-white group-hover:gap-4 transition-all">
                      Voir le film <ArrowRight className="w-4 h-4 text-orange-500" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      <Footer />
    </div>
  );
}

