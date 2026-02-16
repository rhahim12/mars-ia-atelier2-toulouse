import React, { useEffect, useRef, useState } from "react";
import {
  Play,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import { t } from "@i18n";
import { Link } from "react-router";
import { toCompetitionFilm } from "../../utils/competitionFilms";

export default function CompetitionPreview() {
  const scrollRef = useRef(null);
  const [films, setFilms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const loadFilms = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch("/api/films/selected?page=1&per_page=12", {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const payload = await response.json();
        const rawFilms = Array.isArray(payload) ? payload : payload.items || [];
        setFilms(rawFilms.map(toCompetitionFilm));
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || "Erreur lors du chargement des films.");
        setFilms([]);
      } finally {
        setLoading(false);
      }
    };

    loadFilms();
    return () => controller.abort();
  }, []);

  const scroll = (direction) => {
    const container = scrollRef.current;
    if (!container) return;

    const { scrollLeft, scrollWidth, clientWidth } = container;
    const scrollAmount = 420;

    if (direction === "left") {
      if (scrollLeft <= 10) {
        container.scrollTo({ left: scrollWidth, behavior: "smooth" });
      } else {
        container.scrollBy({ left: -scrollAmount, behavior: "smooth" });
      }
    } else if (scrollLeft + clientWidth >= scrollWidth - 10) {
      container.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      container.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <section className="relative w-full py-24 bg-[#050505] text-white overflow-hidden">
      <div className="absolute left-[-10%] top-1/2 w-[400px] h-[400px] bg-orange-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-6 relative">
        <div className="flex justify-between items-end mb-12">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Play className="w-4 h-4 text-orange-500 fill-orange-500" />
              <span className="text-orange-500 font-mono text-sm tracking-widest uppercase">
                <Link className="text-orange-500 hover:text-orange-400 transition-colors" to="/films">
                  {t("Selection Officielle")}
                </Link>
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-white">
              {t("Films en")} <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-500">
                {t("Compétition")}
              </span>
            </h2>
          </div>

          <div className="hidden md:flex gap-4">
            <button
              onClick={() => scroll("left")}
              className="p-3 rounded-full border border-white/10 hover:bg-white hover:text-black transition-all active:scale-95"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={() => scroll("right")}
              className="p-3 rounded-full border border-white/10 hover:bg-white hover:text-black transition-all active:scale-95"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>

        {error ? (
          <div className="mb-8 rounded-xl border border-red-500/30 bg-red-950/20 px-4 py-3 text-sm text-red-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-12 text-center text-slate-300">
            Chargement des films sélectionnés...
          </div>
        ) : null}

        {!loading && films.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-12 text-center text-slate-300">
            Aucun film sélectionné n'est disponible pour le moment.
          </div>
        ) : null}

        {!loading && films.length > 0 ? (
          <>
            <div
              ref={scrollRef}
              className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-12"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {films.map((film) => (
                <Link
                  to={`/film/${film.id}`}
                  key={film.id}
                  className="min-w-[300px] md:min-w-[400px] snap-center group relative rounded-2xl overflow-hidden bg-[#09090b] border border-white/5 hover:border-orange-500/50 transition-all duration-500"
                >
                  <div className="relative h-[500px] w-full overflow-hidden">
                    <img
                      src={film.posterUrl}
                      alt={film.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent opacity-90" />

                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center hover:scale-110 transition-transform">
                        <Play className="w-6 h-6 text-white fill-white ml-1" />
                      </div>
                    </div>
                  </div>

                  <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-black to-transparent">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-orange-400 text-xs font-bold uppercase tracking-wider">
                        {film.categoryLabel}
                      </span>
                    </div>

                    <h3 className="text-2xl font-bold text-white mb-1 group-hover:text-orange-400 transition-colors">
                      {film.title}
                    </h3>
                    <p className="text-slate-400 text-sm">
                      {t("de")} {film.directorName}
                    </p>
                  </div>
                </Link>
              ))}

              <div className="min-w-[200px] flex items-center justify-center snap-center">
                <Link to="/films" className="flex flex-col items-center gap-4 group">
                  <div className="w-16 h-16 rounded-full border border-white/20 flex items-center justify-center group-hover:bg-orange-500 group-hover:border-orange-500 transition-all">
                    <ArrowRight className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-sm font-bold uppercase tracking-widest text-white">
                    {t("Voir tout")}
                  </span>
                </Link>
              </div>
            </div>

            <div className="absolute top-0 right-0 h-full w-32 bg-gradient-to-l from-[#050505] to-transparent pointer-events-none md:hidden" />
          </>
        ) : null}
      </div>
    </section>
  );
}

