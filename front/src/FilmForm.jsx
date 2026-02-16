import { useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import ReactPlayer from "react-player";
import Tooltip from "./component/sharedComponent/Tooltip.jsx";
import toast from "react-hot-toast";
import { filmFormSchema } from "./validation/schemas.js";
import { t } from "@i18n";

const AI_TOOL_OPTIONS = [
  "ChatGPT",
  "Claude",
  "Midjourney",
  "DALL-E-3",
  "Runway Gen-2",
  "Pika Labs",
  "Luma Dream Machine",
  "Suno AI",
  "Eleven Labs",
  "Stable Diffusion",
  "Krea.AI"];


const parseDelimitedList = (value) => {
  if (!value) return [];
  const trimmed = String(value).trim();
  if (!trimmed) return [];
  try {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => String(item).trim()).filter(Boolean);
    }
  } catch {


    // ignore JSON parse failures
  } return trimmed.split(/[\n,;]+/).
    map((item) => item.trim()).
    filter(Boolean);
};

const formatListAsLines = (values) => values.filter(Boolean).join("\n");

const uniqueList = (values) => {
  const seen = new Set();
  const result = [];
  values.forEach((item) => {
    const normalized = String(item).trim();
    if (!normalized) return;
    const key = normalized.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    result.push(normalized);
  });
  return result;
};

const emptySocialLinks = {
  instagram: "",
  tiktok: "",
  facebook: "",
  linkedin: "",
  x: "",
};

const parseSocialLinks = (value) => {
  if (!value) return { ...emptySocialLinks };
  const trimmed = String(value).trim();
  if (!trimmed) return { ...emptySocialLinks };

  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === "object") {
      return {
        instagram: String(parsed.instagram || "").trim(),
        tiktok: String(parsed.tiktok || "").trim(),
        facebook: String(parsed.facebook || "").trim(),
        linkedin: String(parsed.linkedin || "").trim(),
        x: String(parsed.x || parsed.twitter || "").trim(),
      };
    }
  } catch {


    // ignore JSON parse failures
  } const result = { ...emptySocialLinks };
  const tokens = trimmed.
    split(/[\n,;]+/).
    map((item) => item.trim()).
    filter(Boolean);

  tokens.forEach((token) => {
    const isLabelToken = token.includes(":") && !/^https?:/i.test(token);
    const [labelRaw, ...rest] = isLabelToken ? token.split(":") : [token];
    const labeledValue = isLabelToken && rest.length ? rest.join(":").trim() : null;
    const label = labelRaw.toLowerCase();
    const valueToUse = labeledValue || token;
    const lowerValue = valueToUse.toLowerCase();

    if (label.includes("insta") || lowerValue.includes("instagram") || lowerValue.includes("insta")) {
      if (!result.instagram) result.instagram = valueToUse;
      return;
    }
    if (label.includes("tiktok") || lowerValue.includes("tiktok")) {
      if (!result.tiktok) result.tiktok = valueToUse;
      return;
    }
    if (label.includes("facebook") || lowerValue.includes("facebook") || lowerValue.includes("fb.com")) {
      if (!result.facebook) result.facebook = valueToUse;
      return;
    }
    if (
      label === "x" ||
      label.includes("twitter") ||
      lowerValue.includes("twitter.com") ||
      lowerValue.includes("x.com")
    ) {
      if (!result.x) result.x = valueToUse;
      return;
    }
    if (label.includes("linkedin") || lowerValue.includes("linkedin")) {
      if (!result.linkedin) result.linkedin = valueToUse;
      return;
    }

    if (!result.instagram) result.instagram = valueToUse;
    else if (!result.tiktok) result.tiktok = valueToUse;
    else if (!result.facebook) result.facebook = valueToUse;
    else if (!result.linkedin) result.linkedin = valueToUse;
    else if (!result.x) result.x = valueToUse;
  });

  return result;
};

const formatSocialLinks = ({ instagram, tiktok, facebook, linkedin, x }) => {
  const rows = [
    { label: "Instagram", value: instagram },
    { label: "TikTok", value: tiktok },
    { label: "Facebook", value: facebook },
    { label: "LinkedIn", value: linkedin },
    { label: "X", value: x },
  ]
    .map((item) => ({ ...item, value: String(item.value || "").trim() }))
    .filter((item) => item.value);

  return rows.map((item) => `${item.label}: ${item.value}`).join("\n");
};

const normalizeAiClassification = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  const normalized = trimmed.toLowerCase().replace(/\s+/g, " ");
  if (normalized === "hybride") return "Hybride";
  if (normalized === "100% ia" || normalized === "100%ia") return "100% IA";
  return trimmed;
};

const formatMetric = (value) => {
  if (value === null || value === undefined) return "—";
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return "—";
  return new Intl.NumberFormat("fr-FR").format(parsed);
};

export default function FilmSubmissionForm() {
  const { register, handleSubmit, watch, setValue, getValues, setError, reset, formState: { errors } } = useForm({
    defaultValues: { subtitles_source: "upload" }
  });
  const [submitStatus, setSubmitStatus] = useState("");
  const [submitIssues, setSubmitIssues] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const searchParams = useMemo(
    () => new URLSearchParams(location.search),
    [location.search]
  );
  const subtitlesSource = watch("subtitles_source", "upload");
  const videoUrl = watch("video_url", "");
  const filmId =
    searchParams.get("film_id") ||
    searchParams.get("id") ||
    params.filmId ||
    "";
  const userIdFromQuery =
    searchParams.get("user_id") ||
    searchParams.get("userId") ||
    "";
  const isEditMode = Boolean(filmId);
  const [directorProfile, setDirectorProfile] = useState(null);
  const [posterPreview, setPosterPreview] = useState(null);
  const [collaborators, setCollaborators] = useState([]);
  const [newCollaborator, setNewCollaborator] = useState({
    civility: "",
    fullname: "",
    profession: "",
    email: "",
    mobilephone: ""
  });
  const [musicCredits, setMusicCredits] = useState([]);
  const [musicInput, setMusicInput] = useState("");
  const [aiStackQuery, setAiStackQuery] = useState("");
  const [aiStackOpen, setAiStackOpen] = useState(false);
  const [aiStackSelected, setAiStackSelected] = useState([]);
  const [youtubeInspection, setYoutubeInspection] = useState(null);
  const [youtubeInspectionError, setYoutubeInspectionError] = useState("");
  const [youtubeInspectionLoading, setYoutubeInspectionLoading] = useState(false);
  const [youtubePlaybackRate, setYoutubePlaybackRate] = useState(1);

  const handleAddCollaborator = () => {
    if (
      !newCollaborator.civility ||
      !newCollaborator.fullname ||
      !newCollaborator.profession ||
      !newCollaborator.email ||
      !newCollaborator.mobilephone
    ) {

      return;
    }

    setCollaborators((prev) => [
      ...prev,
      { ...newCollaborator, id: Date.now() },
    ]);

    setNewCollaborator({
      civility: "",
      fullname: "",
      profession: "",
      email: "",
      mobilephone: "",
    });

  };

  const handleRemoveCollaborator = (id) => {
    setCollaborators((prev) => prev.filter((c) => c.id !== id));
  };

  const directorSocialInstagram = watch("director_social_instagram");
  const directorSocialX = watch("director_social_x");
  const directorSocialTiktok = watch("director_social_tiktok");
  const directorSocialFacebook = watch("director_social_facebook");
  const directorSocialLinkedin = watch("director_social_linkedin");

  const aiToolOptions = useMemo(
    () => Array.from(new Set(AI_TOOL_OPTIONS)),
    []
  );

  const filteredAiTools = useMemo(() => {
    const normalizedQuery = aiStackQuery.trim().toLowerCase();
    return aiToolOptions.filter((tool) => {
      if (aiStackSelected.includes(tool)) return false;
      if (!normalizedQuery) return true;
      return tool.toLowerCase().includes(normalizedQuery);
    });
  }, [aiStackQuery, aiStackSelected, aiToolOptions]);

  useEffect(() => {
    const combined = formatSocialLinks({
      instagram: directorSocialInstagram || "",
      x: directorSocialX || "",
      tiktok: directorSocialTiktok || "",
      facebook: directorSocialFacebook || "",
      linkedin: directorSocialLinkedin || ""
    });
    setValue("director_social_links", combined, { shouldValidate: true });
  }, [
    directorSocialInstagram,
    directorSocialX,
    directorSocialTiktok,
    directorSocialFacebook,
    directorSocialLinkedin,
    setValue,
  ]);

  useEffect(() => {
    const combined = formatListAsLines(musicCredits);
    setValue("music_credits", combined, { shouldValidate: true });
  }, [musicCredits, setValue]);

  useEffect(() => {
    const combined = aiStackSelected.join(", ");
    setValue("ai_stack", combined, { shouldValidate: true });
    setValue("ai_tools", aiStackSelected);
  }, [aiStackSelected, setValue]);

  const addMusicCredit = (value) => {
    const cleaned = String(value || "").trim();
    if (!cleaned) return;
    const exists = musicCredits.some(
      (item) => item.toLowerCase() === cleaned.toLowerCase()
    );
    if (exists) return;
    setMusicCredits((prev) => [...prev, cleaned]);
    setMusicInput("");
  };

  const removeMusicCredit = (value) => {
    setMusicCredits((prev) => prev.filter((item) => item !== value));
  };

  const addAiStackTool = (tool) => {
    const cleaned = String(tool || "").trim();
    if (!cleaned) return;
    const exists = aiStackSelected.some(
      (item) => item.toLowerCase() === cleaned.toLowerCase()
    );
    if (exists) return;
    setAiStackSelected((prev) => [...prev, cleaned]);
    setAiStackQuery("");
  };

  const removeAiStackTool = (tool) => {
    setAiStackSelected((prev) => prev.filter((item) => item !== tool));
  };

  const inspectYoutubeVideo = async (rawUrl, { silent = false } = {}) => {
    const value = String(rawUrl || "").trim();

    if (!value) {
      setYoutubeInspection(null);
      setYoutubeInspectionError("");
      return null;
    }

    setYoutubeInspectionLoading(true);
    setYoutubeInspectionError("");

    try {
      const response = await fetch(
        `/api/youtube/inspect?url=${encodeURIComponent(value)}`
      );
      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          payload?.message ||
          payload?.error ||
          `HTTP ${response.status}`;
        throw new Error(message);
      }

      setYoutubeInspection(payload);
      return payload;
    } catch (error) {
      const message = error?.message || "Vérification YouTube impossible.";
      setYoutubeInspection(null);
      setYoutubeInspectionError(message);
      if (!silent) {
        toast.error(message);
      }
      return null;
    } finally {
      setYoutubeInspectionLoading(false);
    }
  };

  useEffect(() => {
    const value = String(videoUrl || "").trim();
    if (!value) {
      setYoutubeInspection(null);
      setYoutubeInspectionError("");
      setYoutubeInspectionLoading(false);
      return;
    }

    const timer = setTimeout(() => {
      inspectYoutubeVideo(value, { silent: true });
    }, 700);

    return () => clearTimeout(timer);
  }, [videoUrl]);

  const onSubmit = async (data) => {
    try {
      setSubmitStatus(""); // reset status
      // ✅ Validation globale "champs obligatoires"
      const missing =
        !data.title?.trim() ||
        !data.title_en?.trim() ||
        !data.year ||
        !data.duration_seconds ||
        !data.country?.trim() ||
        !data.original_language?.trim() ||
        !data.synopsis?.trim() ||
        !data.synopsis_en?.trim() ||
        !data.music_credits?.trim() ||
        !data.ai_classification?.trim() ||
        !data.ai_stack?.trim() ||
        !data.ai_methodology?.trim() ||
        !data.director_first_name?.trim() ||
        !data.director_last_name?.trim() ||
        !data.director_email?.trim() ||
        !data.director_social_links?.trim() ||
        !data.rights_confirmed ||
        !data.rules_acceptation ||
        // poster obligatoire uniquement en création (pas forcément en edit)
        (!isEditMode && (!data.poster || !data.poster.length));
      setSubmitIssues([]);

      const normalizedAiTools = Array.isArray(data.ai_tools) ?
        data.ai_tools :
        data.ai_tools ?
          [data.ai_tools] :
          [];
      const computedLanguage =
        data.language && String(data.language).trim() ||
        data.original_language && String(data.original_language).trim() ||
        "Français";

      const parsed = filmFormSchema.safeParse({
        ...data,
        language: computedLanguage,
        ai_tools: normalizedAiTools
      });

      if (!parsed.success) {
        const issues = parsed.error.issues || [];
        issues.forEach((issue) => {
          const field = issue.path?.[0];
          if (field) {
            setError(field, { type: "manual", message: issue.message });
          }
        });
        setSubmitIssues(
          issues.map((issue) => issue.message || "Champ invalide")
        );
        setSubmitStatus("Veuillez corriger les champs en erreur.");
        const firstField = issues[0]?.path?.[0];
        if (firstField && typeof document !== "undefined") {
          const el =
            document.querySelector(`[name="${firstField}"]`) ||
            document.getElementById(firstField);
          if (el?.scrollIntoView) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          if (el?.focus) el.focus();
        }
        return;
      }

      const safe = parsed.data;

      // Optionnel : exiger une vidéo ou un lien youtube
      // (tu peux enlever si pas demandé par le cahier des charges)
      const hasVideoFile = data.video && data.video.length;
      const hasYoutube = data.video_url && String(data.video_url).trim().length > 0;
      const videoMissing = !hasVideoFile && !hasYoutube;

      if (missing || videoMissing) {
        toast.error("Vous devez remplir tous les champs obligatoires");
        setSubmitStatus("Vous devez remplir tous les champs obligatoires");
        return;
      }

      if (hasYoutube) {
        const inspected = await inspectYoutubeVideo(data.video_url, { silent: true });
        if (!inspected) {
          const message = t("Lien YouTube invalide ou vidéo inaccessible.");
          setSubmitStatus(message);
          toast.error(message);
          return;
        }
      }

      const formData = new FormData();
      const appendIfPresent = (key, value) => {
        if (value === undefined || value === null || value === "") return;
        formData.append(key, value);
      };
      // Ajout des champs texte
      appendIfPresent("title", safe.title);
      appendIfPresent("title_en", safe.title_en);
      appendIfPresent("synopsis", safe.synopsis);
      appendIfPresent("synopsis_en", safe.synopsis_en);
      appendIfPresent("year", safe.year);
      appendIfPresent("duration_seconds", safe.duration_seconds);
      appendIfPresent("country", safe.country);
      appendIfPresent("language", safe.language);
      appendIfPresent("original_language", safe.original_language);
      appendIfPresent("video_url", safe.video_url);
      appendIfPresent("music_credits", safe.music_credits);
      appendIfPresent("director_first_name", safe.director_first_name);
      appendIfPresent("director_last_name", safe.director_last_name);
      appendIfPresent("director_email", safe.director_email);
      appendIfPresent("director_phone", safe.director_phone);
      appendIfPresent("director_social_links", safe.director_social_links);
      appendIfPresent("ai_classification", safe.ai_classification);
      appendIfPresent("ai_stack", safe.ai_stack);
      appendIfPresent("ai_methodology", safe.ai_methodology);
      appendIfPresent("subtitles_source", safe.subtitles_source);
      appendIfPresent("subtitles_mediawen_ref", safe.subtitles_mediawen_ref);

      // Ajouter les collaborateurs en JSON
      const safeCollaborators = collaborators.map((c) => ({
        civility: c.civility,
        fullname: c.fullname,
        profession: c.profession,
        email: c.email,
        mobilephone: c.mobilephone,
      }));
      formData.append("collaborators", JSON.stringify(safeCollaborators));


      // IA tools → on les concatène en string si plusieurs coché
      if (normalizedAiTools.length) {
        normalizedAiTools.forEach((tool) =>
          formData.append("ai_tools", tool)
        );
      }

      // Fichiers
      if (data.poster && data.poster.length) {
        formData.append("poster", data.poster[0]);
      }
      if (data.video && data.video.length) {
        formData.append("video", data.video[0]);
      }
      if (data.subtitles && data.subtitles.length) {
        formData.append("subtitles", data.subtitles[0]);
      }
      // Champs boolean
      formData.append(
        "rights_confirmed",
        safe.rights_confirmed ? "true" : "false"
      );
      formData.append(
        "promo_consent",
        safe.promo_consent ? "true" : "false"
      );
      formData.append(
        "rules_acceptation",
        safe.rules_acceptation ? "true" : "false"
      );


      // APPEL API
      const storedUserId = localStorage.getItem("marsai_user_id");
      const userId = userIdFromQuery || storedUserId;
      if (!userId) {
        throw new Error("Veuillez vous inscrire avant de soumettre un film.");
      }
      const res = await fetch(
        isEditMode ? `/api/films/${filmId}` : "/api/films-submissions/submit",
        {
          method: isEditMode ? "PATCH" : "POST",
          headers: {
            "x-user-id": userId
          },
          body: formData
        }
      );

      if (!res.ok) {
        const raw = await res.text();
        let errorPayload = null;
        try {
          errorPayload = raw ? JSON.parse(raw) : null;
        } catch {
          // ignore non-JSON error body
        }

        const detailIssues = Array.isArray(errorPayload?.details) ?
          errorPayload.details.map((item) => `${item.path || "champ"}: ${item.message || "invalide"}`) :
          [];
        const fieldIssues = Array.isArray(errorPayload?.fields) ?
          errorPayload.fields.map((field) => `Champ manquant: ${field}`) :
          [];
        const allIssues = [...detailIssues, ...fieldIssues];
        if (allIssues.length) {
          setSubmitIssues(allIssues);
        }

        const message =
          errorPayload?.detail ||
          errorPayload?.message ||
          errorPayload?.error ||
          raw ||
          `HTTP ${res.status}`;
        throw new Error(message);
      }


      const result = await res.json();
      console.log("Film envoyé:", result);

      setSubmitStatus(isEditMode ? "Film modifie avec succes !" : "Film soumis avec succès !");
      setSubmitIssues([]);
      navigate("/director");
    } catch (err) {
      console.error("Erreur fetch:", err);
      setSubmitStatus("❌ " + err.message);
    }
  };
  const onInvalid = () => {
    toast.error("Vous devez remplir tous les champs obligatoires");
  };



  useEffect(() => {
    const loadFilm = async () => {
      if (!isEditMode) return;
      try {
        const normalizeFilmPayload = (payload) => {
          if (Array.isArray(payload)) {
            return payload.find((item) => String(item?.id) === String(filmId)) || null;
          }
          if (payload && typeof payload === "object") {
            if (Array.isArray(payload.film)) {
              return payload.film.find((item) => String(item?.id) === String(filmId)) || null;
            }
            if (payload.film && typeof payload.film === "object") {
              return payload.film;
            }
            if (Array.isArray(payload.data)) {
              return payload.data.find((item) => String(item?.id) === String(filmId)) || null;
            }
            if (payload.data && typeof payload.data === "object") {
              return payload.data;
            }
            if ("id" in payload || "title" in payload) {
              return payload;
            }
          }
          return null;
        };

        let film = null;
        const detailResponse = await fetch(`/api/films/${filmId}`);
        if (detailResponse.ok) {
          const detailPayload = await detailResponse.json();
          film = normalizeFilmPayload(detailPayload);
        }

        if (!film) {
          const fallbackUserId = userIdFromQuery || localStorage.getItem("marsai_user_id");
          if (fallbackUserId) {
            const listResponse = await fetch(`/api/films/user/${encodeURIComponent(fallbackUserId)}`);
            if (listResponse.ok) {
              const listPayload = await listResponse.json();
              film = normalizeFilmPayload(listPayload);
            }
          }
        }

        if (!film || typeof film !== "object") {
          throw new Error("Film introuvable");
        }

        const parsedSocial = parseSocialLinks(film.director_social_links);
        const parsedMusic = uniqueList(parseDelimitedList(film.music_credits));
        const parsedAiStack = uniqueList(parseDelimitedList(film.ai_stack || film.ai_tool_name));

        reset({
          title: film.title ?? "",
          title_en: film.title_en ?? "",
          synopsis: film.synopsis ?? "",
          synopsis_en: film.synopsis_en ?? "",
          year: film.year ?? "",
          duration_seconds: film.duration_seconds ?? "",
          country: film.country ?? "",
          language: film.language ?? "",
          original_language: film.original_language ?? "",
          video_url: film.video_url ?? "",
          music_credits: parsedMusic.join("\n"),
          director_first_name: film.director_first_name ?? "",
          director_last_name: film.director_last_name ?? "",
          director_email: film.director_email ?? "",
          director_phone: film.director_phone ?? "",
          director_social_instagram: parsedSocial.instagram,
          director_social_x: parsedSocial.x,
          director_social_tiktok: parsedSocial.tiktok,
          director_social_facebook: parsedSocial.facebook,
          director_social_linkedin: parsedSocial.linkedin,
          director_social_links: formatSocialLinks(parsedSocial),
          ai_classification: normalizeAiClassification(film.ai_classification),
          ai_stack: parsedAiStack.join(", "),
          ai_tools: parsedAiStack,
          ai_methodology: film.ai_methodology ?? "",
          subtitles_source: film.subtitles_source ?? "upload",
          subtitles_mediawen_ref: film.subtitles_mediawen_ref ?? "",
          rights_confirmed: Boolean(film.rights_confirmed),
          rules_acceptation: Boolean(film.rules_acceptation),
          promo_consent: Boolean(film.promo_consent),
        });

        const safeCollaborators = Array.isArray(film.collaborators) ?
          film.collaborators.map((collab, index) => ({
            ...collab,
            id: collab?.id ?? Date.now() + index
          })) :
          [];
        setCollaborators(safeCollaborators);
        setMusicCredits(parsedMusic);
        setAiStackSelected(parsedAiStack);
      } catch (err) {
        setSubmitStatus("❌ " + (err.message || "Erreur chargement film"));
        toast.error("Impossible de préremplir ce film");
      }
    };

    loadFilm();
  }, [filmId, isEditMode, reset, userIdFromQuery]);

  useEffect(() => {
    const loadProfile = async () => {
      const storedUserId = localStorage.getItem("marsai_user_id");
      const userId = userIdFromQuery || storedUserId;
      if (!userId) return;
      try {
        const [profileResponse, userResponse] = await Promise.all([
          fetch(`/api/director-profiles/${userId}`),
          fetch(`/api/users/${userId}`)]
        );
        if (!profileResponse.ok) return;
        const payload = await profileResponse.json();
        const userPayload = userResponse.ok ? await userResponse.json() : null;
        setDirectorProfile(payload || null);

        if (!isEditMode) {
          const maybeSetValue = (field, value) => {
            if (!value) return;
            const current = getValues(field);
            if (!current) setValue(field, value);
          };
          maybeSetValue("director_first_name", payload?.first_name);
          maybeSetValue("director_last_name", payload?.last_name);
          maybeSetValue("director_email", userPayload?.email);
          maybeSetValue("director_phone", payload?.phone);
          const parsedSocial = parseSocialLinks(payload?.social_links);
          maybeSetValue("director_social_instagram", parsedSocial.instagram);
          maybeSetValue("director_social_x", parsedSocial.x);
          maybeSetValue("director_social_tiktok", parsedSocial.tiktok);
          maybeSetValue("director_social_facebook", parsedSocial.facebook);
          maybeSetValue("director_social_linkedin", parsedSocial.linkedin);
        }
      } catch {
        setDirectorProfile(null);
      }
    };

    loadProfile();
  }, [getValues, isEditMode, setValue, userIdFromQuery]);

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans text-gray-900">
      {/* Header */}
      <header className="flex justify-between items-center mb-8">
        <button
          type="button"
          onClick={() => navigate("/director")}
          className="text-gray-400 hover:text-gray-600 flex items-center gap-2 text-sm">

          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          {t("RETOUR TABLEAU DE BORD")}
        </button>
        {/* Bloc à droite */}
        <div className="ml-auto flex items-center gap-5 text-sm">
          {/* Texte en colonne */}
          <div className="flex flex-col text-right">
            <span className="font-semibold">
              {directorProfile?.first_name || directorProfile?.last_name ?
                `${directorProfile?.first_name ?? ""} ${directorProfile?.last_name ?? ""}`.trim() : t("R\xC9ALISATEUR")
              }
            </span>
            <span className="text-xs text-[#FF5845] drop-shadow-sm -500">{t("R\xC9ALISATEUR")}</span>
          </div>

          {/* Avatar */}
          <div className="h-10 w-10 overflow-hidden rounded-lg bg-[#E2E8F0] flex items-center justify-center text-xs font-bold text-gray-600">
            {directorProfile?.avatar_url ?
              <img
                src={directorProfile.avatar_url}
                alt={t("Avatar r\xE9alisateur")}
                className="h-full w-full object-cover" /> :


              directorProfile?.first_name?.[0] || "R"
            }
          </div>
        </div>
      </header>

      {/* Title Section */}
      <section className="mb-12 bg-gray-200 py-8 rounded-lg">
        <div className="flex flex-col items-center text-center">

          {/* Ligne 1 : image + appel à projets */}
          <div className="flex items-center gap-3 mb-4">
            <img src="test.png" alt={t("appel \xE0 projets")} className="h-8 w-auto" />
            <div className="uppercase text-xs text-[#FF5845] drop-shadow-sm  tracking-widest">
              {t("APPEL \xC0 PROJETS 2026")}
            </div>
          </div>

          {/* Ligne 2 : titre */}
          <h1 className="text-5xl font-extrabold mb-2">
            {isEditMode ? t("MODIFIER UN ") : t("SOUMETTRE UN ")}
            <span className="text-[#246BAD] drop-shadow-sm">{t("FILM")}</span>
          </h1>

          {/* Ligne 3 : description */}
          <p className="mb-4 text-gray-600 py-4 max-w-md">
            {isEditMode ? t("Mettez a jour les informations de votre film. Les champs marques par une etoile (*) sont obligatoires.") : t("Transmettez les elements techniques, l'usage de l'IA et la composition de votre equipe. Tous les champs marques par une etoile (*) sont obligatoires.")

            }
          </p>

        </div>
      </section>

      {/* Form */}
      <form
        onSubmit={handleSubmit(onSubmit, onInvalid)}
        className="max-w-5xl mx-auto space-y-8"
        noValidate>

        {submitIssues.length ?
          <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p className="font-semibold">{t("Champs \xE0 corriger :")}</p>
            <ul className="mt-2 list-disc pl-5">
              {submitIssues.map((message, index) =>
                <li key={`${index}-${message}`}>{message}</li>
              )}
            </ul>
          </div> :
          null}
        <p className="font-semibold tracking-wide text-[#FF5845] drop-shadow-sm -700 text-sm mb-4">{t("01. IDENTIT\xC9 DU FILM")}</p>
        {/* 01. Identité du film */}
        <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-6">

          <div className="flex flex-col md:flex-row md:space-x-8 gap-4">
            <div className="flex-1">
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="title">{t("Titre de l\u2019oeuvre* (FR)")}</label>
              <input
                {...register("title", { required: true })}
                id="title"
                type="text"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("Titre du film")} />

              {errors.title && <p className="text-red-300 text-xs mt-1">{errors.title.message}</p>}
            </div>

            <div className="flex-1">
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="title_en">{t("Titre de l\u2019oeuvre* (EN)")}</label>
              <input
                {...register("title_en", { required: true })}
                id="title_en"
                type="text"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("English title")} />

              {errors.title_en && <p className="text-red-300 text-xs mt-1">{errors.title_en.message}</p>}
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:space-x-8 gap-4">
            <div className="flex-1">
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="year">{t("Ann\xE9e*")}</label>
              <input
                {...register("year", { required: true })}
                id="year"
                type="number"
                min="1900"
                max="2100"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("2026")} />

              {errors.year && <p className="text-red-300 text-xs mt-1">{errors.year.message}</p>}
            </div>

            <div className="flex-1">
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="duration_seconds">{t("Dur\xE9e* (secondes)")}</label>
              <input
                {...register("duration_seconds", { required: true })}
                id="duration_seconds"
                type="number"
                min="1"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("900")} />

              {errors.duration_seconds && <p className="text-red-300 text-xs mt-1">{errors.duration_seconds.message}</p>}
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:space-x-8 gap-4">
            <div className="flex-1">
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="country">{t("Pays d\u2019origine*")}</label>
              <input
                {...register("country", { required: true })}
                id="country"
                type="text"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("France")} />

              {errors.country && <p className="text-red-300 text-xs mt-1">{errors.country.message}</p>}
            </div>

            <div className="flex-1">
              <label
                className="block text-xs font-semibold text-gray-500 mb-1"
                htmlFor="language"
              >
                LANGUE DE DIFFUSION*
              </label>
              <input
                {...register("language", { required: "La langue de diffusion est requise" })}
                id="language"
                type="text"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="Français"
              />
              {errors.language && (
                <p className="text-red-300 text-xs mt-1">{errors.language.message}</p>
              )}
            </div>

            <div className="flex-1">
              <label
                className="block text-xs font-semibold text-gray-500 mb-1"
                htmlFor="original_language"
              >
                LANGUE ORIGINALE*
              </label>
              <input
                {...register("original_language", { required: true })}
                id="original_language"
                type="text"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("Fran\xE7ais")} />

              {errors.original_language && <p className="text-red-300 text-xs mt-1">{errors.original_language.message}</p>}
            </div>

          </div>

          {/* <div>
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="language">Langue* (interface / soumission)</label>
              <input
                {...register("language", { required: "La langue est requise" })}
                id="language"
                type="text"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder="Français"
              />
              {errors.language && <p className="text-red-300 text-xs mt-1">{errors.language.message}</p>}
             </div> */}


          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="synopsis">{t("Description / Synopsis* (FR)")}</label>
              <textarea
                {...register("synopsis", { required: true })}
                id="synopsis"
                rows={4}
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-3 px-4 text-sm placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("R\xE9sum\xE9 du film...")} />

              {errors.synopsis && <p className="text-red-300 text-xs mt-1">{errors.synopsis.message}</p>}
            </div>

            <div>
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="synopsis_en">{t("Description / Synopsis* (EN)")}</label>
              <textarea
                {...register("synopsis_en", { required: true })}
                id="synopsis_en"
                rows={4}
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-3 px-4 text-sm placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("English synopsis...")} />

              {errors.synopsis_en && <p className="text-red-300 text-xs mt-1">{errors.synopsis_en.message}</p>}
            </div>
          </div>



          <div>
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="music_credits">
              {t("Droits d\u2019auteurs musique / banques de sons*")}
              <Tooltip text="Si vous utilisez une musique dans votre film, il vous faut en être l’ayant droit ou avoir acquis l’autorisation d’usage auprès de l’auteur ou de ses ayants droit. Une preuve pourra vous être demandée par notre équipe. De nombreuses musiques sont par ailleurs libres de droit, par exemple la bibliothèque audio de YouTube. En suivant, merci d'indiquer les crédits musicaux, licences ou banques de sons utilisées" />
            </label>

            <div className="w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm focus-within:ring-2 focus-within:ring-indigo-600">
              <div className="flex flex-wrap gap-2">
                {musicCredits.map((credit) =>
                  <span key={credit} className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-semibold text-gray-700">
                    {credit}
                    <button
                      type="button"
                      onClick={() => removeMusicCredit(credit)}
                      className="text-gray-400 hover:text-gray-700"
                      aria-label={`Retirer ${credit}`}>
                      {t("\xD7")}

                    </button>
                  </span>
                )}
                <input
                  id="music_credits"
                  type="text"
                  value={musicInput}
                  onChange={(event) => setMusicInput(event.target.value)}
                  onBlur={() => addMusicCredit(musicInput)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addMusicCredit(musicInput);
                    }
                  }}
                  className="min-w-[200px] flex-1 bg-transparent py-1 text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                  placeholder={t("Ajoutez un cr\xE9dit puis Entr\xE9e")} />

              </div>
            </div>
            <input type="hidden" {...register("music_credits", { required: true })} />
          </div>
        </fieldset>


        <p className="font-semibold tracking-wide text-[#FF5845] drop-shadow-sm -700 text-sm mb-4">{t("02. M\xC9DIA & DIFFUSION")}</p>
        {/* 02. Média & Diffusion */}
        <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-6">
          <div>
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="youtube_link">{t("Lien YouTube")}</label>
            <input
              {...register("video_url")}
              id="youtube_link"
              type="url"
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              placeholder={t("https://youtube.com/...")} />

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => inspectYoutubeVideo(videoUrl)}
                className="rounded-md bg-gray-900 px-3 py-2 text-xs font-semibold text-white hover:bg-gray-800 transition"
                disabled={youtubeInspectionLoading}>
                {youtubeInspectionLoading ? t("Vérification en cours...") : t("Vérifier la vidéo YouTube")}
              </button>

              {youtubeInspection?.videoId &&
                <span className="text-xs text-gray-600">
                  {t("ID vidéo")} : <span className="font-mono">{youtubeInspection.videoId}</span>
                </span>
              }
            </div>

            {youtubeInspectionError &&
              <p className="mt-2 text-xs font-semibold text-red-600">{youtubeInspectionError}</p>
            }

            {youtubeInspection &&
              <div className="mt-4 rounded-md border border-gray-200 bg-gray-50 p-4 space-y-3">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                  <div className="rounded-md bg-white p-2 border border-gray-200">
                    <p className="text-gray-500">{t("Vues")}</p>
                    <p className="font-semibold text-gray-800">{formatMetric(youtubeInspection.statistics?.viewCount)}</p>
                  </div>
                  <div className="rounded-md bg-white p-2 border border-gray-200">
                    <p className="text-gray-500">{t("Likes")}</p>
                    <p className="font-semibold text-gray-800">{formatMetric(youtubeInspection.statistics?.likeCount)}</p>
                  </div>
                  <div className="rounded-md bg-white p-2 border border-gray-200">
                    <p className="text-gray-500">{t("Durée")}</p>
                    <p className="font-semibold text-gray-800">{youtubeInspection.duration?.label || "—"}</p>
                  </div>
                  <div className="rounded-md bg-white p-2 border border-gray-200">
                    <p className="text-gray-500">{t("Statut")}</p>
                    <p className="font-semibold text-gray-800">{youtubeInspection.status?.privacyStatus || "—"}</p>
                  </div>
                </div>

                <div className="text-xs">
                  <p className="font-semibold text-gray-700">{youtubeInspection.title || "—"}</p>
                  <p className="text-gray-500">{youtubeInspection.channelTitle || "—"}</p>
                </div>

                {youtubeInspection.warnings?.length ?
                  <ul className="list-disc pl-5 text-xs text-amber-700 space-y-1">
                    {youtubeInspection.warnings.map((warning) =>
                      <li key={warning}>{warning}</li>
                    )}
                  </ul> :
                  <p className="text-xs text-green-700">{t("Aucune alerte bloquante détectée par les vérifications YouTube de base.")}</p>
                }

                <p className="text-[11px] text-gray-600">
                  {t("Note : l'API YouTube standard ne permet pas de certifier automatiquement les droits d'auteur ni le caractère légal du contenu.")}
                </p>

                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-gray-600" htmlFor="youtube_speed">
                    {t("Vitesse")}
                  </label>
                  <select
                    id="youtube_speed"
                    value={youtubePlaybackRate}
                    onChange={(event) => setYoutubePlaybackRate(Number(event.target.value))}
                    className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-600">
                    <option value={1}>x1</option>
                    <option value={1.5}>x1.5</option>
                    <option value={2}>x2</option>
                  </select>
                </div>

                <div className="overflow-hidden rounded-md border border-gray-200 bg-black aspect-video">
                  <ReactPlayer
                    src={`https://www.youtube.com/watch?v=${youtubeInspection.videoId}`}
                    width="100%"
                    height="100%"
                    controls
                    playbackRate={youtubePlaybackRate}
                    config={{
                      youtube: {
                        playerVars: { rel: 0, modestbranding: 1 },
                      },
                    }}
                  />
                </div>
              </div>
            }

          </div>

          <div>
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="video">{t("Fichier vid\xE9o")}</label>
            <input
              {...register("video")}
              id="video"
              type="file"
              accept="video/*"
              className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-gray-200 file:px-4 file:py-2 file:text-xs file:font-semibold" />

          </div>

          <div>
            <label
              className="block text-xs uppercase font-semibold text-gray-500 mb-1"
              htmlFor="poster">
              {t("Affiche officielle * (Poster)")}

            </label>

            <div className="sm:w-[280px] sm:h-[180px] rounded-md border border-dashed border-gray-300 bg-gray-100 flex items-center justify-center cursor-pointer hover:border-indigo-600 transition relative overflow-hidden">
              <input
                {...register("poster")}
                id="poster"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setPosterPreview(URL.createObjectURL(file));
                  }
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />

              {posterPreview ?
                <img src={posterPreview} alt={t("Affiche preview")} className="object-cover w-full h-full" /> :

                <div className="text-xs text-gray-500 pointer-events-none">{t("Cliquez pour uploader une affiche (PNG, JPG)")}</div>
              }
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-1">{t("Sous-titres")}</label>

            <div className="flex flex-col md:flex-row md:items-center gap-3 text-xs text-gray-600">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="upload"
                  {...register("subtitles_source")}
                  defaultChecked
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-600" />
                {t("Upload .SRT")}

              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="mediawen"
                  {...register("subtitles_source")}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-600" />
                {t("Mediawen")}
                <Tooltip text="Mediawen : Votre traducteur intelligent. Un outil professionnel pour générer automatiquement des sous-titres et traduire vos vidéos dans plus de 60 langues en quelques clics. Simple, rapide et précis." />


              </label>
            </div>

            {subtitlesSource !== "mediawen" &&
              <input
                {...register("subtitles")}
                id="subtitles"
                type="file"
                accept=".srt"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-gray-200 file:px-4 file:py-2 file:text-xs file:font-semibold" />

            }

            {subtitlesSource === "mediawen" &&
              <input
                {...register("subtitles_mediawen_ref")}
                id="subtitles_mediawen_ref"
                type="text"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("Lien ou r\xE9f\xE9rence Mediawen")} />

            }
          </div>
        </fieldset>


        <p className="font-semibold tracking-wide uppercase text-xs mb-4 text-[#FF5845] drop-shadow-sm -700">{t("03. D\xC9CLARATION TECHNOLOGIQUE")}</p>
        {/* 03. Déclaration technologique */}
        <fieldset className="bg-gray-900 text-gray-300 rounded-lg p-8 space-y-6">

          <p className="text-xs border border-gray-700 rounded-md p-4 leading-tight">
            {t("MARS.A.I exige une transparence totale sur l'utilisation de l'intelligence artificielle.\n            S\xE9lectionnez tous les outils g\xE9n\xE9ratifs sollicit\xE9s dans votre processus cr\xE9atif.")}

          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs uppercase font-semibold text-gray-400 mb-1 mt-6" htmlFor="ai_classification">{t("Classification IA*")}</label>
              <div className="space-y-2 text-xs text-gray-300">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    value="Hybride"
                    {...register("ai_classification", { required: true })}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-600" />
                  {t("Hybride")}

                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    value="100% IA"
                    {...register("ai_classification", { required: true })}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-600"
                  />
                  {t("100% IA")}

                </label>
              </div>
              {errors.ai_classification && <p className="text-red-400 text-xs mt-1">{errors.ai_classification.message}</p>}
            </div>

            <div>
              <label className="block text-xs uppercase font-semibold text-gray-400 mb-1 mt-6" htmlFor="ai_stack">{t("Stack IA*")}</label>
              <div className="relative">
                <input
                  id="ai_stack"
                  type="text"
                  value={aiStackQuery}
                  onChange={(event) => setAiStackQuery(event.target.value)}
                  onFocus={() => setAiStackOpen(true)}
                  onBlur={() => setTimeout(() => setAiStackOpen(false), 150)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      if (filteredAiTools.length) {
                        addAiStackTool(filteredAiTools[0]);
                      }
                    }
                    if (event.key === "Escape") {
                      setAiStackOpen(false);
                    }
                  }}
                  className="w-full rounded-md border border-gray-700 bg-gray-800 py-2 px-3 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  placeholder={t("Rechercher un outil IA")} />

                {aiStackOpen && filteredAiTools.length > 0 &&
                  <ul className="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-md border border-gray-700 bg-gray-800 text-sm text-gray-200">
                    {filteredAiTools.map((tool) =>
                      <li key={tool}>
                        <button
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => addAiStackTool(tool)}
                          className="w-full px-3 py-2 text-left hover:bg-gray-700">

                          {tool}
                        </button>
                      </li>
                    )}
                  </ul>
                }
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {aiStackSelected.map((tool) =>
                  <span key={tool} className="inline-flex items-center gap-2 rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-xs uppercase tracking-wide text-gray-200">
                    {tool}
                    <button
                      type="button"
                      onClick={() => removeAiStackTool(tool)}
                      className="text-gray-400 hover:text-white"
                      aria-label={`Retirer ${tool}`}>
                      {t("\xD7")}

                    </button>
                  </span>
                )}
              </div>
              <input type="hidden" {...register("ai_stack", { required: true })} />
              <input type="hidden" {...register("ai_tools")} />
              {errors.ai_stack && <p className="text-red-400 text-xs mt-1">{errors.ai_stack.message}</p>}
            </div>

            <div>
              <label className="block text-xs uppercase font-semibold text-gray-400 mb-1 mt-6" htmlFor="ai_methodology">{t("M\xE9thodologie IA*")}</label>
              <textarea
                {...register("ai_methodology", { required: true })}
                id="ai_methodology"
                rows={3}
                className="w-full rounded-md border border-gray-700 bg-gray-800 py-2 px-3 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("Workflow, \xE9tapes, prompts...")} />

              {errors.ai_methodology && <p className="text-red-400 text-xs mt-1">{errors.ai_methodology.message}</p>}
            </div>
          </div>
        </fieldset>

        <p className="font-semibold tracking-wide mb-4 text-[#FF5845] drop-shadow-sm-700">{t("04. COORDONN\xC9ES DU R\xC9ALISATEUR")}</p>
        {/* 04. Coordonnées du réalisateur */}
        <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="director_first_name">{t("Pr\xE9nom*")}</label>
              <input
                {...register("director_first_name", { required: true })}
                id="director_first_name"
                type="text"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("Jean")} />
              {errors.director_first_name && <p className="text-red-300 text-xs mt-1">{errors.director_first_name.message}</p>}
            </div>

            <div>
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="director_last_name">{t("Nom*")}</label>
              <input
                {...register("director_last_name", { required: true })}
                id="director_last_name"
                type="text"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("Dupont")} />
              {errors.director_last_name && <p className="text-red-300 text-xs mt-1">{errors.director_last_name.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="director_email">{t("Email*")}</label>
              <input
                {...register("director_email", { required: true })}
                id="director_email"
                type="email"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("jean.dupont@email.com")} />
              {errors.director_email && <p className="text-red-300 text-xs mt-1">{errors.director_email.message}</p>}
            </div>

            <div>
              <label className="block text-xs uppercase font-semibold text-gray-500 mb-1" htmlFor="director_phone">{t("T\xE9l\xE9phone")}</label>
              <input
                {...register("director_phone")}
                id="director_phone"
                type="tel"
                className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                placeholder={t("+33 x xx xx xx xx")} />
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-5">
            <p className="text-xs font-semibold text-gray-500 mb-4">{t("Collaborateurs (optionnel)")}</p>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600">{t("Civilité*")}</label>
                <div className="relative">
                  <select
                    value={newCollaborator.civility}
                    onChange={(e) => setNewCollaborator({ ...newCollaborator, civility: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800 appearance-none focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all">
                    <option value="">--</option>
                    <option value="M.">M.</option>
                    <option value="Mme">Mme</option>
                  </select>
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600">{t("Prénom et nom*")}</label>
                <input
                  type="text"
                  value={newCollaborator.fullname}
                  onChange={(e) => setNewCollaborator({ ...newCollaborator, fullname: e.target.value })}
                  placeholder={t("Jean Dupont")}
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all" />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600">{t("Profession*")}</label>
                <input
                  type="text"
                  value={newCollaborator.profession}
                  onChange={(e) => setNewCollaborator({ ...newCollaborator, profession: e.target.value })}
                  placeholder={t("Réalisateur")}
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all" />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600">{t("Email*")}</label>
                <input
                  type="email"
                  value={newCollaborator.email}
                  onChange={(e) => setNewCollaborator({ ...newCollaborator, email: e.target.value })}
                  placeholder={t("exemple@email.com")}
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all" />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600">{t("Téléphone*")}</label>
                <input
                  type="tel"
                  value={newCollaborator.mobilephone}
                  onChange={(e) => setNewCollaborator({ ...newCollaborator, mobilephone: e.target.value })}
                  placeholder={t("+33 6 12 34 56 78")}
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 px-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-all" />
              </div>
            </div>

            <div className="flex justify-end mt-4">
              <button
                type="button"
                onClick={handleAddCollaborator}
                className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-lg shadow-sm hover:bg-gray-800 transition-all duration-200 text-xs font-bold">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                {t("Ajouter un collaborateur")}
              </button>
            </div>
          </div>

          {collaborators.length > 0 &&
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-gray-700 px-1">{t("Collaborateurs ajoutés :")}</h4>

              {collaborators.map((collab) =>
                <div
                  key={collab.id}
                  className="group bg-white border border-gray-300 hover:border-purple-400 rounded-lg p-4 transition-all duration-200 hover:shadow-sm">
                  <div className="flex items-center justify-between gap-4">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 flex-1">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">{t("Civilité")}</p>
                        <p className="text-sm font-semibold text-gray-900">{collab.civility}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">{t("Nom")}</p>
                        <p className="text-sm font-semibold text-gray-900">{collab.fullname}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">{t("Profession")}</p>
                        <p className="text-sm text-gray-700">{collab.profession}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">{t("Email")}</p>
                        <p className="text-sm text-gray-700">{collab.email}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">{t("Téléphone")}</p>
                        <p className="text-sm text-gray-700">{collab.mobilephone}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveCollaborator(collab.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                      title={t("Supprimer")}>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}
            </div>
          }

          {collaborators.length === 0 &&
            <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
              <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-10 w-10 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <p className="text-sm font-medium text-gray-600">{t("Aucun collaborateur ajouté")}</p>
              <p className="text-xs text-gray-500 mt-1">{t("Remplissez le formulaire et cliquez sur \"Ajouter un collaborateur\"")}</p>
            </div>
          }

          <div>
            <label className="block text-xs uppercase font-semibold text-gray-500 mb-3">{t("Liens r\xE9seaux sociaux*")}</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_instagram">{t("Instagram")}</label>
                <input
                  {...register("director_social_instagram")}
                  id="director_social_instagram"
                  type="url"
                  className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  placeholder={t("https://instagram.com/...")} />
              </div>
              <div>
                <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_x">{t("X (Twitter)")}</label>
                <input
                  {...register("director_social_x")}
                  id="director_social_x"
                  type="url"
                  className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  placeholder={t("https://x.com/...")} />
              </div>
              <div>
                <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_tiktok">{t("TikTok")}</label>
                <input
                  {...register("director_social_tiktok")}
                  id="director_social_tiktok"
                  type="url"
                  className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  placeholder={t("https://tiktok.com/@...")} />
              </div>
              <div>
                <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_facebook">{t("Facebook")}</label>
                <input
                  {...register("director_social_facebook")}
                  id="director_social_facebook"
                  type="url"
                  className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  placeholder={t("https://facebook.com/...")} />
              </div>
              <div>
                <label className="block text-[11px] uppercase font-semibold text-gray-400 mb-1" htmlFor="director_social_linkedin">{t("LinkedIn")}</label>
                <input
                  {...register("director_social_linkedin")}
                  id="director_social_linkedin"
                  type="url"
                  className="w-full rounded-md border border-gray-300 bg-gray-100 py-2 px-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  placeholder={t("https://linkedin.com/in/...")} />
              </div>
            </div>
            <input type="hidden" {...register("director_social_links", { required: true })} />
            {errors.director_social_links && <p className="text-red-300 text-xs mt-2">{errors.director_social_links.message}</p>}
          </div>
        </fieldset>



              <p className="font-semibold tracking-wide text-[#FF5845] drop-shadow-sm -700 text-sm mb-2">{t("05. CERTIFICATIONS")}</p>
              {/* 05. Certifications */}
              <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-4">

                <label className="flex items-start gap-3 text-xs text-gray-600 m-px">
                  <input
                    type="checkbox"
                    {...register("rights_confirmed", { required: true })}
                    className="mt-0.5 h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
                  />
                  <span>{t("Je certifie d\xE9tenir les droits d'auteur de cette \u0153uvre*.")}</span>
                </label>
                {errors.rights_confirmed &&
                  <p className="text-red-300 text-xs">{errors.rights_confirmed.message}</p>
                }

                <label className="flex items-start gap-3 text-xs text-gray-600 m-px">


                  <input
                    type="checkbox"
                    {...register("rules_acceptation", { required: true })}
                    className="mt-0.5 h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
                  />
                  <span>{t("J'accepte le r\xE8glement du festival*.")}</span>
                </label>
                {errors.rules_acceptation &&
                  <p className="text-red-300 text-xs ">{errors.rules_acceptation.message}</p>
                }

                <label className="flex items-start gap-3 text-xs text-gray-600">
                  <input
                    type="checkbox"
                    {...register("promo_consent")}
                    className="mt-0.5 h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600" />

                  <span>{t("J'autorise l'utilisation d'extraits \xE0 des fins de promotion.")}</span>
                </label>
              </fieldset>

              {/* Footer */}
              <div className="text-center text-xs italic text-gray-600 mt-6">
                {t("En soumettant, vous certifiez d\xE9tenir les droits d'auteur de cette \u0153uvre.")}
              </div>

              <button
                type="submit"
                className="block mx-auto mt-6 px-10 py-3 rounded-md bg-[#246BAD] drop-shadow-sm-600 text-white text-sm font-semibold hover:bg-[#FF5845] drop-shadow-sm-700 transition">

                {isEditMode ? t("Enregistrer les modifications") : t("Finaliser ma soumission")}
              </button>

              {submitStatus &&
                <p className="mt-4 text-center font-semibold text-green-600">{submitStatus}</p>
              }
            </form>
          </div>
          );
  }
