const SELECTED_STATUSES = new Set(["selected", "selectionne", "selectionnee"]);

export const normalizeStatus = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

export const isSelectedFilm = (film) =>
  SELECTED_STATUSES.has(normalizeStatus(film?.selection_status ?? film?.status));

export const normalizeMediaUrl = (value) => {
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

const formatDuration = (value) => {
  const seconds = Number(value);
  if (!Number.isFinite(seconds) || seconds <= 0) return "—";

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  }

  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
};

export const getDirectorName = (film) => {
  const firstName = String(film?.director_first_name ?? "").trim();
  const lastName = String(film?.director_last_name ?? "").trim();
  const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();
  if (fullName) return fullName;

  const fallback = String(film?.director ?? "").trim();
  return fallback || "Réalisateur inconnu";
};

export const toCompetitionFilm = (film) => {
  const safeFilm = film || {};
  const synopsis =
    String(safeFilm.synopsis ?? "").trim() ||
    String(safeFilm.synopsis_en ?? "").trim() ||
    "Synopsis non disponible.";
  const aiStack = String(safeFilm.ai_stack ?? "").trim();
  const aiMethodology = String(safeFilm.ai_methodology ?? "").trim();
  const aiToolName = String(safeFilm.ai_tool_name ?? "").trim();
  const musicCredits = String(safeFilm.music_credits ?? "").trim();
  const directorSocialLinks = String(safeFilm.director_social_links ?? "").trim();
  const directorName = getDirectorName(safeFilm);

  return {
    ...safeFilm,
    directorName,
    yearLabel: safeFilm.year || "—",
    durationLabel: formatDuration(safeFilm.duration_seconds),
    categoryLabel: String(safeFilm.ai_classification ?? "").trim() || "Compétition",
    posterUrl: normalizeMediaUrl(safeFilm.poster_thumb_url || safeFilm.poster_url) || "/film.png",
    synopsisText: synopsis,
    aiDetails: {
      visuals: aiToolName || aiStack || "Non renseigné",
      audio: musicCredits || "Non renseigné",
      script: aiMethodology || aiStack || "Non renseigné",
    },
    directorProfile: {
      name: directorName,
      bio: directorSocialLinks || "Profil réalisateur non renseigné.",
    },
  };
};

export const extractYouTubeVideoId = (input) => {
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
    // regex fallback below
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

export const buildVideoCandidates = (film) => {
  const fileSource = normalizeMediaUrl(film?.video_file_url);
  const youtubeOrRemoteSource = normalizeMediaUrl(film?.video_url);

  const expanded = [];

  if (youtubeOrRemoteSource) {
    expanded.push(...buildYouTubeCandidates(youtubeOrRemoteSource));
    expanded.push(youtubeOrRemoteSource);
  }

  if (fileSource) {
    expanded.push(fileSource);
  }

  return Array.from(new Set(expanded.filter(Boolean)));
};

