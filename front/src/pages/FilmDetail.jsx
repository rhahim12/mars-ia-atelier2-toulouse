import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, Link } from "react-router";
import { Play, Share2, ArrowLeft, Cpu, User } from "lucide-react";
import Footer from "../component/layout/Footer";
import {
  buildVideoCandidates,
  extractYouTubeVideoId,
  isSelectedFilm,
  normalizeMediaUrl,
  toCompetitionFilm,
} from "../utils/competitionFilms";

const fallbackDirectorProfile = {
  bio: "Profil réalisateur non renseigné.",
  avatar_url: "",
  first_name: "",
  last_name: "",
  country: "",
  school: "",
  phone: "",
  birth_date: "",
  social_links: "",
};

const formatProfileDate = (value) => {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const requestFullscreenSafely = async (element) => {
  if (!element) return false;

  const candidate =
    element.requestFullscreen ||
    element.webkitRequestFullscreen ||
    element.mozRequestFullScreen ||
    element.msRequestFullscreen;

  if (!candidate) return false;

  try {
    await candidate.call(element);
    return true;
  } catch {
    return false;
  }
};

export default function FilmDetail() {
  const { id } = useParams();
  const [film, setFilm] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [directorProfile, setDirectorProfile] = useState(fallbackDirectorProfile);
  const [showDirectorDetails, setShowDirectorDetails] = useState(false);
  const [manualLaunchCount, setManualLaunchCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const filmId = Number.parseInt(id, 10);
  const playerSectionRef = useRef(null);
  const html5VideoRef = useRef(null);
  const youtubeIframeRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    const loadFilm = async () => {
      setLoading(true);
      setError("");
      setFilm(null);
      setSuggestions([]);
      setDirectorProfile(fallbackDirectorProfile);
      setShowDirectorDetails(false);
      setManualLaunchCount(0);

      try {
        const [filmResponse, selectedResponse] = await Promise.all([
          fetch(`/api/films/${encodeURIComponent(id)}`, { signal: controller.signal }),
          fetch("/api/films/selected", { signal: controller.signal }),
        ]);

        if (!filmResponse.ok) {
          throw new Error("Film introuvable");
        }

        const rawFilm = await filmResponse.json();
        if (!isSelectedFilm(rawFilm)) {
          throw new Error("Ce film ne fait pas partie de la sélection officielle.");
        }

        const mappedFilm = toCompetitionFilm(rawFilm);
        setFilm(mappedFilm);

        if (selectedResponse.ok) {
          const selectedPayload = await selectedResponse.json();
          const selectedItems = Array.isArray(selectedPayload)
            ? selectedPayload
            : selectedPayload.items || [];

          const mappedSuggestions = selectedItems
            .filter((candidate) => Number(candidate?.id) !== Number(rawFilm.id))
            .map(toCompetitionFilm)
            .slice(0, 3);

          setSuggestions(mappedSuggestions);
        }

        const directorId = rawFilm.user_id || rawFilm.director_id;
        if (directorId) {
          const profileResponse = await fetch(
            `/api/director-profiles/${encodeURIComponent(directorId)}`,
            { signal: controller.signal }
          );
          if (profileResponse.ok) {
            const profilePayload = await profileResponse.json();
            setDirectorProfile({
              bio: profilePayload?.bio || fallbackDirectorProfile.bio,
              avatar_url: normalizeMediaUrl(profilePayload?.avatar_url || ""),
              first_name: profilePayload?.first_name || "",
              last_name: profilePayload?.last_name || "",
              country: profilePayload?.country || "",
              school: profilePayload?.school || "",
              phone: profilePayload?.phone || "",
              birth_date: profilePayload?.birth_date || "",
              social_links: profilePayload?.social_links || "",
            });
          }
        }
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || "Erreur lors du chargement du film.");
      } finally {
        setLoading(false);
      }
    };

    loadFilm();
    window.scrollTo(0, 0);
    return () => controller.abort();
  }, [id]);

  const videoCandidates = useMemo(() => buildVideoCandidates(film), [film]);
  const primaryVideoSource = videoCandidates[0] || "";
  const youtubeVideoId = useMemo(
    () => extractYouTubeVideoId(primaryVideoSource),
    [primaryVideoSource]
  );
  const youtubeEmbedUrl = youtubeVideoId
    ? `https://www.youtube.com/embed/${youtubeVideoId}?autoplay=${
        manualLaunchCount > 0 ? "1" : "0"
      }&mute=${manualLaunchCount > 0 ? "0" : "1"}&rel=0&playsinline=1&fs=1&launch=${manualLaunchCount}`
    : "";

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    if (!navigator?.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleLaunchFilm = async () => {
    if (!primaryVideoSource) return;

    playerSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    if (youtubeVideoId) {
      let fullscreenDone = await requestFullscreenSafely(youtubeIframeRef.current);
      if (!fullscreenDone) {
        fullscreenDone = await requestFullscreenSafely(playerSectionRef.current);
      }
      setManualLaunchCount((previous) => previous + 1);
      return;
    }

    const videoElement = html5VideoRef.current;
    if (!videoElement) return;

    let fullscreenDone = await requestFullscreenSafely(videoElement);
    if (!fullscreenDone) {
      fullscreenDone = await requestFullscreenSafely(playerSectionRef.current);
    }

    try {
      videoElement.currentTime = 0;
    } catch {
      // Ignore currentTime failures.
    }

    try {
      videoElement.muted = false;
      await videoElement.play();
    } catch {
      try {
        await videoElement.play();
      } catch {
        // Ignore autoplay restrictions.
      }
    }

    if (!fullscreenDone && typeof videoElement.webkitEnterFullscreen === "function") {
      try {
        videoElement.webkitEnterFullscreen();
      } catch {
        // Ignore unsupported fullscreen fallback.
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white bg-black">
        Chargement du film...
      </div>
    );
  }

  if (!film || error || !Number.isFinite(filmId)) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white bg-black px-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Film introuvable</h1>
          {error ? <p className="text-slate-300 mb-6">{error}</p> : null}
          <Link to="/films" className="text-orange-500 hover:underline">
            Retour au catalogue
          </Link>
        </div>
      </div>
    );
  }

  const directorName = film.directorName;
  const directorAvatar = directorProfile.avatar_url || "";
  const directorBio = directorProfile.bio || film.directorProfile.bio;
  const directorInitial = directorName.charAt(0).toUpperCase();
  const directorBirthDateLabel = formatProfileDate(directorProfile.birth_date);
  const directorSocialLinks = String(directorProfile.social_links || "").trim();

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans">
      <div
        ref={playerSectionRef}
        className="relative w-full h-[60vh] md:h-[80vh] bg-black"
      >
        {youtubeEmbedUrl ? (
          <iframe
            ref={youtubeIframeRef}
            src={youtubeEmbedUrl}
            title={film.title}
            className="w-full h-full object-cover opacity-80"
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
          />
        ) : primaryVideoSource ? (
          <video
            ref={html5VideoRef}
            src={primaryVideoSource}
            className="w-full h-full object-cover opacity-80"
            autoPlay
            muted
            controls
            playsInline
          />
        ) : (
          <div className="w-full h-full grid place-items-center text-slate-300 px-6 text-center">
            Cette vidéo n'est pas disponible pour le moment.
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent" />

        <Link
          to="/films"
          className="absolute top-24 left-6 z-20 flex items-center gap-2 px-4 py-2 rounded-full bg-black/50 backdrop-blur hover:bg-white/10 transition-colors border border-white/10 text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> Retour
        </Link>
      </div>

      <div className="container mx-auto px-6 relative -mt-32 z-10 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="px-3 py-1 rounded bg-orange-500 text-black text-xs font-black uppercase tracking-wider">
                  {film.categoryLabel}
                </span>
                <span className="text-slate-400 text-sm">
                  {film.yearLabel} • {film.durationLabel}
                </span>
              </div>

              <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-6 leading-tight">
                {film.title}
              </h1>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={handleLaunchFilm}
                  disabled={!primaryVideoSource}
                  className="px-8 py-4 bg-white text-black font-bold rounded-full hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                >
                  <Play className="w-5 h-5 fill-black" />
                  Lancer le film
                </button>
                <button
                  onClick={handleShare}
                  className="px-4 py-4 rounded-full border border-white/20 hover:bg-white/10 transition-colors"
                >
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-8 rounded-2xl bg-[#09090b] border border-white/5">
              <h3 className="text-xl font-bold mb-4 text-white">Synopsis</h3>
              <p className="text-slate-300 leading-relaxed text-lg">{film.synopsisText}</p>
            </div>

            <div className="p-8 rounded-2xl bg-gradient-to-br from-purple-900/10 to-blue-900/10 border border-purple-500/20">
              <div className="flex items-center gap-3 mb-6">
                <Cpu className="w-6 h-6 text-purple-400" />
                <h3 className="text-xl font-bold text-purple-100">Fiche IA</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-xs text-purple-400 uppercase tracking-widest mb-1">Visuel</p>
                  <p className="font-mono text-white font-bold">{film.aiDetails.visuals}</p>
                </div>
                <div>
                  <p className="text-xs text-purple-400 uppercase tracking-widest mb-1">Audio / OST</p>
                  <p className="font-mono text-white font-bold">{film.aiDetails.audio}</p>
                </div>
                <div>
                  <p className="text-xs text-purple-400 uppercase tracking-widest mb-1">Scénario</p>
                  <p className="font-mono text-white font-bold">{film.aiDetails.script}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="p-6 rounded-2xl bg-[#09090b] border border-white/5 sticky top-24">
              <h3 className="text-sm font-mono text-slate-500 uppercase tracking-widest mb-6">
                Réalisé par
              </h3>

              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-orange-500 bg-slate-800 flex items-center justify-center text-lg font-black">
                  {directorAvatar ? (
                    <img
                      src={directorAvatar}
                      alt={directorName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    directorInitial
                  )}
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white">{directorName}</h4>
                  <p className="text-xs text-orange-400">Sélection officielle Mars.AI</p>
                </div>
              </div>

              <p className="text-sm text-slate-400 mb-6 leading-relaxed">{directorBio}</p>

              <button
                type="button"
                onClick={() => setShowDirectorDetails((previous) => !previous)}
                className="w-full py-3 rounded-lg border border-white/10 text-sm font-bold flex items-center justify-center gap-2 text-slate-300 hover:bg-white/5 transition-colors"
              >
                <User className="w-4 h-4" />
                {showDirectorDetails ? "Masquer le profil réalisateur" : "Profil réalisateur"}
              </button>

              {showDirectorDetails ? (
                <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4 space-y-2 text-sm text-slate-300">
                  {directorProfile.country ? <p><span className="text-slate-500">Pays:</span> {directorProfile.country}</p> : null}
                  {directorProfile.school ? <p><span className="text-slate-500">École / Formation:</span> {directorProfile.school}</p> : null}
                  {directorProfile.phone ? <p><span className="text-slate-500">Téléphone:</span> {directorProfile.phone}</p> : null}
                  {film.director_email ? <p><span className="text-slate-500">Email:</span> {film.director_email}</p> : null}
                  {directorBirthDateLabel ? <p><span className="text-slate-500">Date de naissance:</span> {directorBirthDateLabel}</p> : null}
                  {directorSocialLinks ? (
                    <p className="whitespace-pre-line">
                      <span className="text-slate-500">Réseaux:</span> {directorSocialLinks}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div>
              <h3 className="text-sm font-mono text-slate-500 uppercase tracking-widest mb-6">
                Vous aimerez aussi
              </h3>
              <div className="space-y-4">
                {suggestions.map((suggestedFilm) => (
                  <Link
                    to={`/film/${suggestedFilm.id}`}
                    key={suggestedFilm.id}
                    className="flex gap-4 group p-3 rounded-xl hover:bg-white/5 transition-colors"
                  >
                    <div className="w-24 h-16 rounded-lg overflow-hidden relative flex-shrink-0">
                      <img
                        src={suggestedFilm.posterUrl}
                        alt={suggestedFilm.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h5 className="font-bold text-white text-sm group-hover:text-orange-500 transition-colors line-clamp-1">
                        {suggestedFilm.title}
                      </h5>
                      <p className="text-xs text-slate-500 mt-1">
                        {suggestedFilm.categoryLabel}
                      </p>
                    </div>
                  </Link>
                ))}
                {suggestions.length === 0 ? (
                  <p className="text-sm text-slate-500">Pas d'autres films disponibles.</p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
