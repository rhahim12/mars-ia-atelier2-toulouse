import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Play, Shuffle, Trophy, Film } from "lucide-react";
import Footer from "../component/layout/Footer";
import { toCompetitionFilm } from "../utils/competitionFilms";

export default function FilmsCatalog() {
  const [currentPage, setCurrentPage] = useState(1);
  const [films, setFilms] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalFilms, setTotalFilms] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [randomLoading, setRandomLoading] = useState(false);
  const navigate = useNavigate();
  const itemsPerPage = 20;

  useEffect(() => {
    const controller = new AbortController();

    const loadSelectedFilms = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(
          `/api/films/selected?page=${currentPage}&per_page=${itemsPerPage}`,
          { signal: controller.signal }
        );
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const payload = await response.json();
        const items = Array.isArray(payload) ? payload : payload.items || [];
        const mappedItems = items.map(toCompetitionFilm);

        setFilms(mappedItems);
        if (Array.isArray(payload)) {
          setTotalFilms(mappedItems.length);
          setTotalPages(Math.ceil(mappedItems.length / itemsPerPage));
        } else {
          const total = Number(payload.total ?? mappedItems.length);
          const pages =
            Number(payload.total_pages) ||
            (total > 0 ? Math.ceil(total / itemsPerPage) : 0);
          setTotalFilms(total);
          setTotalPages(pages);
        }
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || "Erreur lors du chargement des films sélectionnés.");
        setFilms([]);
        setTotalFilms(0);
        setTotalPages(0);
      } finally {
        setLoading(false);
      }
    };

    loadSelectedFilms();
    return () => controller.abort();
  }, [currentPage]);

  const handleRandomVideo = async () => {
    setRandomLoading(true);
    setError("");
    try {
      const response = await fetch("/api/films/selected/random");
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const randomFilm = await response.json();
      if (!randomFilm?.id) {
        throw new Error("Aucun film sélectionné disponible.");
      }
      navigate(`/film/${randomFilm.id}`);
    } catch (err) {
      setError(err.message || "Impossible de récupérer un film aléatoire.");
    } finally {
      setRandomLoading(false);
    }
  };

  const paginate = (pageNumber) => {
    if (pageNumber === currentPage) return;
    setCurrentPage(pageNumber);
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans">
      <div className="pt-32 pb-12 container mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12">
          <div>
            <span className="text-orange-500 font-mono text-sm tracking-widest uppercase mb-2 flex items-center gap-2">
              <Film className="w-4 h-4" /> Catalogue 2026
            </span>
            <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter">
              La Sélection <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-purple-600">
                Officielle
              </span>
            </h1>
            <p className="mt-4 text-sm text-slate-400">
              {totalFilms} film{totalFilms > 1 ? "s" : ""} sélectionné{totalFilms > 1 ? "s" : ""}
            </p>
          </div>

          <div className="flex gap-4">
            <button
              onClick={handleRandomVideo}
              disabled={randomLoading || loading || totalFilms === 0}
              className="px-6 py-3 rounded-full border border-white/10 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all group"
            >
              <Shuffle className="w-4 h-4 text-purple-400 group-hover:rotate-180 transition-transform duration-500" />
              <span className="font-bold text-sm">
                {randomLoading ? "Recherche..." : "Aléatoire"}
              </span>
            </button>

            <Link
              to="/winners"
              className="px-6 py-3 rounded-full bg-orange-500 hover:bg-orange-600 flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(249,115,22,0.3)]"
            >
              <Trophy className="w-4 h-4" />
              <span className="font-bold text-sm">Le Palmarès</span>
            </Link>
          </div>
        </div>

        {error ? (
          <div className="mb-8 rounded-xl border border-red-500/30 bg-red-950/20 px-4 py-3 text-sm text-red-200">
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
            Aucun film sélectionné disponible pour le moment.
          </div>
        ) : null}

        {!loading && films.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {films.map((film) => (
              <Link
                to={`/film/${film.id}`}
                key={film.id}
                className="group relative block bg-[#09090b] rounded-2xl overflow-hidden border border-white/5 hover:border-orange-500/50 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={film.posterUrl}
                    alt={film.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />

                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/30 flex items-center justify-center">
                      <Play className="w-5 h-5 fill-white text-white ml-1" />
                    </div>
                  </div>

                  <div className="absolute top-2 right-2 px-2 py-1 bg-black/60 backdrop-blur rounded text-[10px] font-mono border border-white/10">
                    {film.durationLabel}
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                      {film.categoryLabel}
                    </span>
                    <span className="text-xs text-slate-500">{film.yearLabel}</span>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-1 line-clamp-1 group-hover:text-orange-500 transition-colors">
                    {film.title}
                  </h3>
                  <p className="text-sm text-slate-400">de {film.directorName}</p>

                  <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                    <span>GEN:</span>
                    <span className="px-1.5 py-0.5 rounded bg-white/5 text-slate-300">
                      {film.aiDetails.visuals}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : null}

        {!loading && totalPages > 1 ? (
          <div className="mt-16 flex justify-center items-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i + 1}
                onClick={() => paginate(i + 1)}
                className={`w-10 h-10 rounded-full flex items-center justify-center font-mono text-sm border transition-all ${
                  currentPage === i + 1
                    ? "bg-orange-500 border-orange-500 text-white shadow-[0_0_15px_rgba(249,115,22,0.4)]"
                    : "bg-transparent border-white/10 text-slate-400 hover:border-white/30 hover:text-white"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <Footer />
    </div>
  );
}

