import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { comiteStatusSchema, listNameSchema, safeId } from "../validation/schemas.js";
import { t } from "@i18n";
import toast from "react-hot-toast";

const normalizeStatus = (value) =>
String(value ?? "").
normalize("NFD").
replace(/[\u0300-\u036f]/g, "").
replace(/[_-]+/g, " ").
replace(/\s+/g, " ").
trim().
toLowerCase();

const NOT_SEEN_STATUSES = new Set([
"pending",
"submitted",
"not seen",
"non visionnee",
"non visionne"]
);
const TO_DISCUSS_STATUSES = new Set([
"to discuss",
"to_discuss",
"a discuter",
"discussion"]
);
const SELECTED_STATUSES = new Set(["selected", "selectionne", "selectionnee"]);
const REFUSED_STATUSES = new Set(["rejected", "refused", "refuse", "refusee"]);

const getStatusGroup = (film) => {
  const status = normalizeStatus(film?.selection_status ?? film?.status);
  if (SELECTED_STATUSES.has(status)) return "selected";
  if (REFUSED_STATUSES.has(status)) return "refused";
  if (TO_DISCUSS_STATUSES.has(status)) return "toDiscuss";
  if (film?.tri_list_id) return "toDiscuss";
  if (NOT_SEEN_STATUSES.has(status) || !status) return "notSeen";
  return "notSeen";
};

const groupFilms = (films) =>
films.reduce(
  (acc, film) => {
    const group = getStatusGroup(film);
    acc[group].push(film);
    return acc;
  },
  { notSeen: [], toDiscuss: [], selected: [], refused: [] }
);

const normalizeVideoUrl = (value) => {
  const raw = String(value ?? "").trim();
  if (!raw) return "";

  const normalized = raw.replace(/\\/g, "/");

  if (/^https?:\/\//i.test(normalized) || normalized.startsWith("//")) {
    return normalized;
  }
  if (normalized.startsWith("/")) {
    return normalized;
  }
  if (normalized.startsWith("uploads/")) {
    return `/${normalized}`;
  }
  if (normalized.includes("/uploads/")) {
    return normalized.slice(normalized.indexOf("/uploads/"));
  }
  if (normalized.includes("uploads/")) {
    return `/${normalized.slice(normalized.indexOf("uploads/"))}`;
  }
  return normalized;
};

const extractYouTubeVideoId = (input) => {
  const raw = String(input ?? "").trim();
  if (!raw) return null;

  const directIdMatch = raw.match(/^[A-Za-z0-9_-]{11}$/);
  if (directIdMatch) return raw;

  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (host === "youtu.be") {
      const candidate = url.pathname.split("/").filter(Boolean)[0] || "";
      return /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : null;
    }
    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "music.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      if (url.pathname === "/watch") {
        const v = url.searchParams.get("v") || "";
        return /^[A-Za-z0-9_-]{11}$/.test(v) ? v : null;
      }
      const parts = url.pathname.split("/").filter(Boolean);
      if (parts.length >= 2 && ["embed", "shorts", "live"].includes(parts[0])) {
        const candidate = parts[1];
        return /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : null;
      }
    }
  } catch {
    // continue with regex fallback
  }

  const fallback = raw.match(/(?:v=|\/)([A-Za-z0-9_-]{11})(?:[?&#/]|$)/);
  return fallback ? fallback[1] : null;
};

const buildYouTubeCandidates = (value) => {
  const id = extractYouTubeVideoId(value);
  if (!id) return [];
  return [
    `https://www.youtube.com/watch?v=${id}`,
    `https://www.youtube.com/embed/${id}`,
    `https://www.youtube-nocookie.com/embed/${id}`,
  ];
};

const buildVideoCandidates = (film) => {
  const fileSource = normalizeVideoUrl(film?.video_file_url);
  const youtubeOrRemoteSource = normalizeVideoUrl(film?.video_url);

  const expanded = [];

  // Priority rule requested: try YouTube first when provided.
  if (youtubeOrRemoteSource) {
    expanded.push(...buildYouTubeCandidates(youtubeOrRemoteSource));
    expanded.push(youtubeOrRemoteSource);
  }

  // Fallback: uploaded file if YouTube fails.
  if (fileSource) {
    expanded.push(fileSource);
  }

  return Array.from(new Set(expanded.filter(Boolean)));
};

export default function JuryScreeningPage() {
  const [activeTab, setActiveTab] = useState("A_VOIR"); // A_VOIR | NOTES | TOUS
  const [selectedId, setSelectedId] = useState(null);
  const [score, setScore] = useState(0);
  const [publicComment, setPublicComment] = useState("");
  const [privateAnnotation, setPrivateAnnotation] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewStatus, setReviewStatus] = useState("");
  const [films, setFilms] = useState([]);
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [listModalOpen, setListModalOpen] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFast, setIsFast] = useState(false);
  const [videoSourceIndex, setVideoSourceIndex] = useState(0);
  const [videoLoadError, setVideoLoadError] = useState("");
  const [videoReady, setVideoReady] = useState(false);
  const videoRef = useRef(null);
  const navigate = useNavigate();

  const searchParams = new URLSearchParams(window.location.search);
  const storedUserId =
  typeof window !== "undefined" ? localStorage.getItem("marsai_user_id") : null;
  const userId = searchParams.get("user_id") || storedUserId || "2";
  const filmIdParamRaw = searchParams.get("film_id");
  const filmIdParam = Number.isFinite(Number(filmIdParamRaw)) ?
  Number(filmIdParamRaw) :
  null;

  const fetchLists = async () => {
    const response = await fetch(
      `/api/comite-lists?user_id=${encodeURIComponent(userId)}`
    );
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    setLists(payload.lists || []);
    return payload.lists || [];
  };

  const fetchFilms = async () => {
    const response = await fetch(
      `/api/jury-profiles/dashboard?user_id=${encodeURIComponent(userId)}`
    );
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    setFilms(payload.films || []);
    return payload.films || [];
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [filmsPayload] = await Promise.all([fetchFilms(), fetchLists()]);
        setSelectedId((prev) => {
          if (filmIdParam && filmsPayload?.some((film) => film.id === filmIdParam)) {
            return filmIdParam;
          }
          return prev ?? filmsPayload?.[0]?.id ?? null;
        });
      } catch (err) {
        setError(err.message || "Erreur inconnue");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [userId]);

  useEffect(() => {
    setPlaybackRate(1);
    setIsFast(false);
    setVideoSourceIndex(0);
    setVideoLoadError("");
    setVideoReady(false);
  }, [selectedId]);

  const groups = useMemo(() => groupFilms(films), [films]);
  const remainingFilms = useMemo(
    () => [...groups.notSeen, ...groups.toDiscuss],
    [groups]
  );
  const completedFilms = useMemo(
    () => [...groups.selected, ...groups.refused],
    [groups]
  );

  const visibleFilms = useMemo(() => {
    const base =
    activeTab === "A_VOIR" ?
    remainingFilms :
    activeTab === "NOTES" ?
    completedFilms :
    films;

    if (!search) return base;
    const query = search.trim().toLowerCase();
    return base.filter((film) =>
    String(film.title ?? "").toLowerCase().includes(query)
    );
  }, [activeTab, remainingFilms, completedFilms, films, search]);

  useEffect(() => {
    if (!visibleFilms.length) return;
    if (!visibleFilms.find((film) => film.id === selectedId)) {
      setSelectedId(visibleFilms[0].id);
    }
  }, [visibleFilms, selectedId]);

  const selectedFilm = films.find((f) => f.id === selectedId) ?? visibleFilms[0];
  const defaultList = lists.find((list) => list.is_default);
  const customLists = useMemo(
    () => lists.filter((list) => !list.is_default),
    [lists]
  );

  useEffect(() => {
    if (!selectedFilm?.id) {
      setScore(0);
      setPublicComment("");
      setPrivateAnnotation("");
      setReviewLoading(false);
      setReviewSaving(false);
      setReviewError("");
      setReviewStatus("");
      return;
    }

    let ignore = false;
    const loadReview = async () => {
      setReviewLoading(true);
      setReviewError("");
      setReviewStatus("");
      try {
        const response = await fetch(
          `/api/comite-films/${selectedFilm.id}/review`,
          {
            headers: { "x-user-id": userId }
          }
        );
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const payload = await response.json();
        if (ignore) return;
        setScore(Number.isFinite(payload?.score) ? payload.score : 0);
        setPublicComment(payload?.comment ?? "");
        setPrivateAnnotation(payload?.annotation ?? "");
      } catch (err) {
        if (ignore) return;
        setReviewError(err.message || t("Erreur lors du chargement de l'évaluation"));
      } finally {
        if (!ignore) setReviewLoading(false);
      }
    };

    loadReview();
    return () => {
      ignore = true;
    };
  }, [selectedFilm?.id, userId]);

  const assignFilmToList = async (listId, listMeta) => {
    if (!selectedFilm) return;
    setError("");
    const listIdResult = safeId.safeParse(listId);
    const filmIdResult = safeId.safeParse(selectedFilm.id);
    if (!listIdResult.success || !filmIdResult.success) {
      setError("Liste invalide.");
      return;
    }
    const safeListId = listIdResult.data;
    const safeFilmId = filmIdResult.data;
    try {
      const response = await fetch(`/api/comite-lists/${safeListId}/films`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId
        },
        body: JSON.stringify({ film_id: safeFilmId })
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const resolvedList =
      listMeta || lists.find((item) => item.id === safeListId);
      setFilms((prev) =>
      prev.map((film) =>
      film.id === safeFilmId ?
      {
        ...film,
        tri_list_id: safeListId,
        tri_list_name: resolvedList?.name ?? null,
        tri_list_is_default: resolvedList?.is_default ?? false,
        selection_status: "TO_DISCUSS"
      } :
      film
      )
      );
      await fetchLists();
      setListModalOpen(false);
    } catch (err) {
      setError(err.message || "Erreur lors de l'ajout à la liste");
    }
  };

  const handleAssignList = async (listId) => {
    await assignFilmToList(listId);
  };

  const handleRemoveFromList = async () => {
    if (!selectedFilm?.tri_list_id) return;
    setError("");
    const listIdResult = safeId.safeParse(selectedFilm.tri_list_id);
    const filmIdResult = safeId.safeParse(selectedFilm.id);
    if (!listIdResult.success || !filmIdResult.success) {
      setError("Liste invalide.");
      return;
    }
    const safeListId = listIdResult.data;
    const safeFilmId = filmIdResult.data;
    try {
      const response = await fetch(
        `/api/comite-lists/${safeListId}/films/${safeFilmId}`,
        {
          method: "DELETE",
          headers: { "x-user-id": userId }
        }
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      setFilms((prev) =>
      prev.map((film) =>
      film.id === selectedFilm.id ?
      {
        ...film,
        tri_list_id: defaultList?.id ?? null,
        tri_list_name: defaultList?.name ?? null,
        tri_list_is_default: defaultList?.is_default ?? false,
        selection_status: "TO_DISCUSS"
      } :
      film
      )
      );
      await fetchLists();
    } catch (err) {
      setError(err.message || "Erreur lors du retrait de la liste");
    }
  };

  const handleCreateList = async () => {
    const nameResult = listNameSchema.safeParse({ name: newListName });
    if (!nameResult.success) {
      setError(nameResult.error.issues?.[0]?.message || "Nom de liste invalide.");
      return;
    }
    const name = nameResult.data.name;
    setError("");
    try {
      const response = await fetch(`/api/comite-lists`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": userId
        },
        body: JSON.stringify({ name })
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      if (payload?.list) {
        setLists((prev) => {
          if (prev.some((item) => item.id === payload.list.id)) return prev;
          return [...prev, payload.list];
        });
        if (selectedFilm) {
          await assignFilmToList(payload.list.id, payload.list);
        } else {
          await fetchLists();
        }
      } else {
        await fetchLists();
      }
      setNewListName("");
    } catch (err) {
      setError(err.message || "Erreur lors de la création de la liste");
    }
  };

  const handleDeleteList = async (listId) => {
    setError("");
    const listIdResult = safeId.safeParse(listId);
    if (!listIdResult.success) {
      setError("Liste invalide.");
      return;
    }
    const safeListId = listIdResult.data;
    try {
      const response = await fetch(`/api/comite-lists/${safeListId}`, {
        method: "DELETE",
        headers: { "x-user-id": userId }
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const currentDefault = lists.find((list) => list.is_default);
      setFilms((prev) =>
      prev.map((film) =>
      film.tri_list_id === safeListId ?
      {
        ...film,
        tri_list_id: currentDefault?.id ?? null,
        tri_list_name: currentDefault?.name ?? null,
        tri_list_is_default: currentDefault?.is_default ?? false,
        selection_status: "TO_DISCUSS"
      } :
      film
      )
      );

      await fetchLists();
    } catch (err) {
      setError(err.message || "Erreur lors de la suppression de la liste");
    }
  };

 const handleUpdateStatus = async (status) => {
  if (!selectedFilm) return;
  setError("");

  const statusResult = comiteStatusSchema.safeParse({ status });
  if (!statusResult.success) {
    setError(statusResult.error.issues?.[0]?.message || "Statut invalide.");
    return;
  }

  const filmIdResult = safeId.safeParse(selectedFilm.id);
  if (!filmIdResult.success) {
    setError("Film invalide.");
    return;
  }

  const safeStatus = statusResult.data.status;
  const safeFilmId = filmIdResult.data;

  try {
    const response = await fetch(`/api/comite-films/${safeFilmId}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-user-id": userId
      },
      body: JSON.stringify({ status: safeStatus })
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    setFilms((prev) =>
      prev.map((film) =>
        film.id === safeFilmId
          ? {
              ...film,
              selection_status: safeStatus.toUpperCase(),
              tri_list_id: null,
              tri_list_name: null,
              tri_list_is_default: false
            }
          : film
      )
    );

    if (safeStatus === "selected") toast.success("Film sélectionné");
    if (safeStatus === "refused") toast.success("Film refusé");
  } catch (e) {
    toast.error("Action impossible");
    setError(e.message || "Erreur lors de la mise à jour du statut");
  }
};

      
    

  const handleSaveReview = async () => {
    if (!selectedFilm) return;
    setReviewSaving(true);
    setReviewError("");
    setReviewStatus("");

    const trimmedComment = publicComment.trim();
    const trimmedAnnotation = privateAnnotation.trim();
    const payload = {
      score,
      comment: trimmedComment ? trimmedComment : null,
      annotation: trimmedAnnotation ? trimmedAnnotation : null,
    };

    try {
      const response = await fetch(
        `/api/comite-films/${selectedFilm.id}/review`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "x-user-id": userId
          },
          body: JSON.stringify(payload)
        }
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      setScore(Number.isFinite(data?.score) ? data.score : 0);
      setPublicComment(data?.comment ?? "");
      setPrivateAnnotation(data?.annotation ?? "");
      setReviewStatus(t("Évaluation enregistrée"));
    } catch (err) {
      setReviewError(err.message || t("Erreur lors de l'enregistrement de l'évaluation"));
    } finally {
      setReviewSaving(false);
    }
  };

  const handlePressStart = () => {
    if (isYoutubeSource) return;
    setPlaybackRate(2);
    setIsFast(true);
  };

  const handlePressEnd = () => {
    if (isYoutubeSource) return;
    setPlaybackRate(1);
    setIsFast(false);
  };

  const filmCountLabel = remainingFilms.length || 0;
  const videoCandidates = useMemo(
    () => buildVideoCandidates(selectedFilm),
    [selectedFilm?.id, selectedFilm?.video_file_url, selectedFilm?.video_url]
  );
  const videoUrl = videoCandidates[videoSourceIndex] || "";
  const youtubeVideoId = useMemo(() => extractYouTubeVideoId(videoUrl), [videoUrl]);
  const isYoutubeSource = Boolean(youtubeVideoId);
  const youtubeEmbedUrl = youtubeVideoId ?
    `https://www.youtube.com/embed/${youtubeVideoId}?rel=0&modestbranding=1&playsinline=1` :
    "";

  const handleVideoError = useCallback(() => {
    setVideoReady(false);
    if (videoSourceIndex + 1 < videoCandidates.length) {
      setVideoSourceIndex((prev) => prev + 1);
      setVideoLoadError("");
      return;
    }
    setVideoLoadError(
      t("Impossible de lire cette vidéo. Vérifiez le lien YouTube ou le fichier uploadé. L'intégration YouTube peut aussi être désactivée par le propriétaire de la vidéo.")
    );
  }, [videoCandidates.length, videoSourceIndex]);

  useEffect(() => {
    setVideoReady(false);
    setVideoLoadError("");
  }, [videoUrl, videoSourceIndex, selectedFilm?.id]);

  useEffect(() => {
    if (!videoUrl || videoReady) return;
    if (isYoutubeSource) return;
    const timeoutId = window.setTimeout(() => {
      if (!videoReady) {
        handleVideoError();
      }
    }, 7000);
    return () => window.clearTimeout(timeoutId);
  }, [handleVideoError, isYoutubeSource, videoReady, videoUrl]);

  useEffect(() => {
    if (isYoutubeSource) return;
    if (!videoRef.current) return;
    try {
      videoRef.current.playbackRate = playbackRate;
    } catch {
      // ignore unsupported playback rate errors
    }
  }, [isYoutubeSource, playbackRate, videoUrl]);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <div className="mx-auto max-w-[1320px] px-4 py-6">
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={() =>
            navigate(`/comite?user_id=${encodeURIComponent(userId)}`)
            }
            className="group inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50">

            <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-50 ring-1 ring-slate-200 group-hover:bg-white">
              <ChevronLeftIcon className="h-4 w-4" />
            </span>
            <span className="hidden sm:inline tracking-widest">{t("RETOUR")}</span>
          </button>

          <div className="flex items-center">
            <span className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-extrabold tracking-widest text-white shadow-sm">
              {t("MARS.AI")}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-sm font-extrabold tracking-wide">{t("MEMBRE")} {userId}</div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-red-500">
                {t("COMIT\xC9")}
              </div>
            </div>
            <div className="h-10 w-10 overflow-hidden rounded-full ring-2 ring-slate-200">
              <img
                alt={t("avatar")}
                className="h-full w-full object-cover"
                src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=70" />

            </div>
          </div>
        </header>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[330px_1fr]">
          <aside className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-widest text-slate-500">
                {t("FILE DE VISIONNAGE")}
              </h2>
              <span className="rounded-full bg-red-500 px-3 py-1 text-xs font-extrabold text-white">
                {filmCountLabel} {t("FILMS")}
              </span>
            </div>

            <div className="mt-4">
              <div className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-slate-200">
                <SearchIcon className="h-4 w-4 text-slate-400" />
                <input
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                  placeholder={t("RECHERCHER UN FILM...")}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)} />

              </div>
            </div>

            <div className="mt-4 flex gap-2 rounded-xl bg-white p-1 ring-1 ring-slate-200">
              <TabButton
                active={activeTab === "A_VOIR"}
                onClick={() => setActiveTab("A_VOIR")}>
                {t("\xC0 \xC9VALUER")}
              
              </TabButton>
              <TabButton
                active={activeTab === "NOTES"}
                onClick={() => setActiveTab("NOTES")}>
                {t("D\xC9CID\xC9S")}
              
              </TabButton>
              <TabButton
                active={activeTab === "TOUS"}
                onClick={() => setActiveTab("TOUS")}>
                {t("TOUS")}
              
              </TabButton>
            </div>

            {loading ?
            <div className="mt-4 text-xs uppercase tracking-widest text-slate-400">
                {t("Chargement...")}
              </div> :
            null}

            {error ?
            <div className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">
                {error}
              </div> :
            null}

            <div className="mt-4 space-y-3">
              {visibleFilms.length === 0 ?
              <div className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-6 text-xs text-slate-400">
                  {t("Aucun film disponible pour cet onglet.")}
                </div> :

              visibleFilms.map((film) => {
                const isSelected = film.id === selectedId;
                return (
                  <button
                    key={film.id ?? film.title}
                    type="button"
                    onClick={() => setSelectedId(film.id)}
                    className={[
                    "w-full rounded-2xl p-3 text-left ring-1 transition",
                    isSelected ?
                    "bg-blue-600 text-white ring-blue-600" :
                    "bg-white text-slate-900 ring-slate-200 hover:bg-slate-50"].
                    join(" ")}>

                      <div className="flex items-center gap-3">
                        <div className="h-14 w-14 overflow-hidden rounded-xl bg-slate-200 ring-1 ring-black/5">
                          {film.poster_url ?
                        <img
                          src={film.poster_url}
                          alt=""
                          className="h-full w-full object-cover" /> :


                        <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                              {t("N/A")}
                            </div>
                        }
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-extrabold">
                            {film.title || t("Film sans titre")}
                          </div>
                          <div
                          className={[
                          "mt-1 text-[11px] font-bold uppercase tracking-widest",
                          isSelected ? "text-white/80" : "text-slate-500"].
                          join(" ")}>

                            {film.tri_list_name ? `Liste : ${film.tri_list_name}` : t("Sans liste")}
                          </div>
                        </div>
                      </div>
                    </button>);

              })
              }
            </div>
          </aside>

          <main className="space-y-6">
            <section className="rounded-2xl bg-white p-2">
              <div className="flex flex-col items-center text-center">
                <div className="grid h-20 w-20 place-items-center rounded-full bg-white shadow-[0_14px_30px_rgba(0,0,0,0.10)] ring-1 ring-slate-200">
                  <div className="grid h-14 w-14 place-items-center rounded-full ring-2 ring-blue-600">
                    <PlayIcon className="h-6 w-6 text-blue-600" />
                  </div>
                </div>

                <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {t("PR\xCAT POUR LES")} <br className="hidden sm:block" />
                  {t("D\xC9LIB\xC9RATIONS ?")}
                </h1>
                <p className="mt-3 max-w-xl text-sm font-medium text-slate-500">
                  {t("S\xE9lectionnez un film dans la file d'attente \xE0 gauche pour commencer\n                  le visionnage et attribuer une note.")}
                
                </p>

                <div className="mt-6 flex w-full max-w-2xl items-center justify-between px-4">
                  <StatBlock value={remainingFilms.length} label="FILMS À NOTER" />
                  <div className="h-10 w-px bg-slate-200" />
                  <div className="text-center">
                    <div className="text-3xl font-extrabold tracking-tight text-red-500">
                      {t("15 JUIN 2026")}
                    </div>
                    <div className="mt-1 text-xs font-extrabold uppercase tracking-[0.25em] text-slate-400">
                      {t("CL\xD4TURE")}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="overflow-hidden rounded-3xl bg-slate-100 shadow-sm ring-1 ring-slate-200">
              <div
                className="relative aspect-[16/7] w-full"
                onPointerDown={handlePressStart}
                onPointerUp={handlePressEnd}
                onPointerLeave={handlePressEnd}
                onPointerCancel={handlePressEnd}>

                {videoUrl && !videoLoadError ?
                isYoutubeSource ?
                <iframe
                  title={selectedFilm?.title || "video"}
                  src={youtubeEmbedUrl}
                  className="absolute inset-0 h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  onLoad={() => setVideoReady(true)} /> :
                <video
                  ref={videoRef}
                  src={videoUrl}
                  className="absolute inset-0 h-full w-full"
                  controls
                  preload="metadata"
                  playsInline
                  onLoadedData={() => setVideoReady(true)}
                  onCanPlay={() => setVideoReady(true)}
                  onError={handleVideoError} /> :


                <img
                  alt={t("video")}
                  className="absolute inset-0 h-full w-full object-cover"
                  src="https://images.unsplash.com/photo-1529421306624-4f0c9b7b6222?auto=format&fit=crop&w=1600&q=70" />

                }
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent" />

                {isFast && !isYoutubeSource ?
                <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-black/70 px-3 py-1 text-xs font-bold uppercase tracking-widest text-white">
                    {t("x2")}
                  </div> :
                null}

                {!videoUrl || videoLoadError ?
                <div className="absolute inset-0 grid place-items-center">
                    <div className="grid h-16 w-24 place-items-center rounded-2xl bg-red-500/90 shadow-[0_12px_24px_rgba(0,0,0,0.18)] ring-1 ring-white/30">
                      <TrianglePlay className="h-7 w-7 text-white" />
                    </div>
                  </div> :
                null}
              </div>
              {videoLoadError ?
              <div className="border-t border-red-100 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                  {videoLoadError}
                  {videoUrl ?
                  <p className="mt-2 break-all font-mono text-[11px] text-red-600/90">
                      Source: {videoUrl}
                    </p> :
                  null}
                  {/^https?:\/\//i.test(videoUrl || "") ?
                  <a
                    href={videoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block text-[11px] font-bold underline underline-offset-2 hover:text-red-800">
                      Ouvrir la vidéo dans un nouvel onglet
                    </a> :
                  null}
                </div> :
              null}
            </section>

            <section className="rounded-3xl bg-slate-100 p-7 shadow-sm ring-1 ring-slate-200">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-extrabold tracking-tight">
                    {selectedFilm?.title || t("Film sans titre")}
                  </h2>
                  <div className="mt-2 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-blue-600">
                    <GlobeIcon className="h-4 w-4" />
                    {selectedFilm?.director_last_name ?
                    `${selectedFilm.director_first_name ?? ""} ${
                    selectedFilm.director_last_name}` : t("\xC9quipe de r\xE9alisation")

                    }
                  </div>
                </div>

                <div className="flex items-baseline gap-1">
                  <div className="text-6xl font-extrabold leading-none">{score}</div>
                  <div className="text-lg font-bold text-slate-500">{t("/10")}</div>
                </div>
              </div>

              <div className="mt-6">
                <div className="text-xs font-extrabold uppercase tracking-[0.3em] text-slate-400">
                  {t("VOTRE \xC9VALUATION")}
                </div>
                <div className="mt-2 text-sm font-bold text-slate-700">{t("Qualit\xE9 globale")}</div>
              </div>

              <div className="mt-6">
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="1"
                  value={score}
                  onChange={(e) => setScore(Number(e.target.value))}
                  disabled={reviewSaving}
                  className="w-full accent-blue-600"
                  aria-label={t("Note de 0 \xE0 10")} />

                <div className="mt-2 flex justify-between px-0.5 text-xs font-bold text-slate-500">
                  {Array.from({ length: 11 }, (_, i) =>
                  <span key={i}>{i}</span>
                  )}
                </div>
              </div>

              <div className="mt-8 grid gap-6 lg:grid-cols-2">
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-[0.3em] text-slate-400">
                    {t("Commentaire public")}
                  </label>
                  <textarea
                    rows={4}
                    value={publicComment}
                    onChange={(event) => setPublicComment(event.target.value)}
                    disabled={reviewSaving}
                    maxLength={2000}
                    className="mt-3 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-300 disabled:opacity-70"
                    placeholder={t("Votre commentaire pour le réalisateur (optionnel)")}
                  />
                  <p className="mt-2 text-xs font-semibold text-slate-500">
                    {t("Visible par le réalisateur")}
                  </p>
                </div>

                <div>
                  <label className="text-xs font-extrabold uppercase tracking-[0.3em] text-slate-400">
                    {t("Annotation privée")}
                  </label>
                  <textarea
                    rows={4}
                    value={privateAnnotation}
                    onChange={(event) => setPrivateAnnotation(event.target.value)}
                    disabled={reviewSaving}
                    maxLength={2000}
                    className="mt-3 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-300 disabled:opacity-70"
                    placeholder={t("Votre commentaire privé (optionnel)")}
                  />
                  <p className="mt-2 text-xs font-semibold text-slate-500">
                    {t("Visible uniquement par vous")}
                  </p>
                </div>
              </div>

              {reviewError ?
              <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-xs font-semibold text-red-600">
                  {reviewError}
                </div> :
              null}

              {reviewStatus ?
              <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-600">
                  {reviewStatus}
                </div> :
              null}

              <div className="mt-7 flex flex-wrap justify-center gap-6">
                <button
                  type="button"
                  onClick={handleSaveReview}
                  disabled={reviewSaving || !selectedFilm}
                  className="min-w-[190px] rounded-xl bg-blue-600 px-6 py-4 text-sm font-extrabold uppercase tracking-wide text-white shadow-[0_10px_18px_rgba(0,0,0,0.10)] active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-70">
                  {t("VALIDER")} 
                  <br /> {t("MA")} <br /> {t("NOTE")}
                </button>

                <button
                  type="button"
                  className="min-w-[190px] rounded-xl bg-slate-900 px-6 py-4 text-sm font-extrabold uppercase tracking-wide text-white shadow-[0_10px_18px_rgba(0,0,0,0.10)] active:translate-y-[1px]">
                  {t("VISIONNER")} 
                  <br /> {t("LE")} <br /> {t("SUIVANT")}
                </button>
              </div>
            </section>

            <section className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-slate-200">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-50 ring-1 ring-violet-100">
                  <UserIcon className="h-5 w-5 text-violet-500" />
                </div>
                <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-700">
                  {t("S\xC9LECTIONNER OU TRIER")}
                </h3>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => handleUpdateStatus("selected")}
                  className="rounded-xl bg-emerald-500 px-6 py-3 text-sm font-extrabold uppercase tracking-wide text-white shadow-sm active:translate-y-[1px]">
                  {t("S\xC9LECTIONNER")}
                
                </button>

                <button
                  type="button"
                  onClick={() => handleUpdateStatus("refused")}
                  className="rounded-xl bg-red-500 px-6 py-3 text-sm font-extrabold uppercase tracking-wide text-white shadow-sm active:translate-y-[1px]">
                  {t("REFUSER")}
                
                </button>

                {customLists.map((list) =>
                <button
                  key={list.id}
                  type="button"
                  onClick={() => handleAssignList(list.id)}
                  className="rounded-xl bg-slate-800 px-5 py-3 text-xs font-extrabold uppercase tracking-wide text-white shadow-sm active:translate-y-[1px]">

                    {list.name}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setListModalOpen(true)}
                  className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-xs font-extrabold uppercase tracking-wide text-slate-700 shadow-sm active:translate-y-[1px]">
                  {t("+ Nouvelle liste")}
                
                </button>
              </div>

              {selectedFilm?.tri_list_id && !selectedFilm?.tri_list_is_default ?
              <button
                type="button"
                onClick={handleRemoveFromList}
                className="mt-4 text-xs font-semibold uppercase tracking-widest text-slate-500 hover:text-slate-700">
                  {t("Retirer de cette liste (retour \xE0 \"\xC0 discuter\")")}
                
              </button> :
              null}
            </section>
          </main>
        </div>
      </div>

      {listModalOpen ?
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold">{t("Listes de tri")}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {t("Placez le film dans une liste personnalis\xE9e ou revenez \xE0 la liste \"\xC0 discuter\".")}
                </p>
              </div>
              <button
              type="button"
              onClick={() => setListModalOpen(false)}
              className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-slate-500">
                {t("Fermer")}
              
            </button>
            </div>

            <div className="mt-6 space-y-3">
              {lists.map((list) =>
            <div
              key={list.id}
              className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3">

                  <button
                type="button"
                onClick={() => handleAssignList(list.id)}
                className="text-left">

                    <div className="text-sm font-semibold">
                      {list.name} {list.is_default ? t("(par d\xE9faut)") : ""}
                    </div>
                    <div className="text-[11px] uppercase tracking-[0.2em] text-slate-400">
                      {list.film_count ?? 0} {t("film")}{(list.film_count ?? 0) > 1 ? t("s") : ""}
                    </div>
                  </button>
                  {!list.is_default ?
              <button
                type="button"
                onClick={() => handleDeleteList(list.id)}
                className="text-xs font-semibold uppercase tracking-widest text-red-500">
                      {t("Supprimer")}
                    
              </button> :
              null}
                </div>
            )}
            </div>

            <div className="mt-6">
              <label className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                {t("Nouvelle liste")}
              </label>
              <div className="mt-2 flex gap-2">
                <input
                type="text"
                value={newListName}
                onChange={(event) => setNewListName(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300"
                placeholder={t("Nom de la liste")} />

                <button
                type="button"
                onClick={handleCreateList}
                className="rounded-xl bg-slate-900 px-4 py-3 text-xs font-extrabold uppercase tracking-widest text-white">
                  {t("Cr\xE9er")}
                
              </button>
              </div>
            </div>
          </div>
        </div> :
      null}
    </div>);

}

function TabButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
      "w-full rounded-lg px-3 py-2 text-xs font-extrabold uppercase tracking-widest transition",
      active ?
      "bg-slate-100 text-blue-600 ring-1 ring-slate-200" :
      "text-slate-500 hover:bg-slate-50"].
      join(" ")}>

      {children}
    </button>);

}

function StatBlock({ value, label }) {
  return (
    <div className="text-center">
      <div className="text-4xl font-extrabold tracking-tight">{value}</div>
      <div className="mt-1 text-xs font-extrabold uppercase tracking-[0.3em] text-slate-400">
        {label}
      </div>
    </div>);

}

function ChevronLeftIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>);

}

function SearchIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.3-4.3" />
      <circle cx="11" cy="11" r="7" />
    </svg>);

}

function PlayIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M8 5v14l11-7-11-7z" />
    </svg>);

}

function TrianglePlay({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M9 7.5v9l8-4.5-8-4.5z" />
    </svg>);

}

function GlobeIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h18" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c3 3 3 15 0 18c-3-3-3-15 0-18z" />
    </svg>);

}

function UserIcon({ className = "" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 21a8 8 0 10-16 0" />
      <circle cx="12" cy="8" r="4" />
    </svg>);

}
