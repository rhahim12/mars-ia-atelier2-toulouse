import { useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import toast from "react-hot-toast";
import { FilmFormSchema } from "../../validation/schemas.js";
import { t } from "@i18n";

// Import des composants
import Header from "./Header.jsx";
import FilmIdentity from "./FilmIdentity.jsx";
import MediaDiffusion from "./MediaDiffusion.jsx";
import Technology from "./Technology.jsx";
import Team from "./Team.jsx";
import Certification from "./Certification.jsx";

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
  "Krea.AI"
];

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
  }
  return trimmed.split(/[\n,;]+/).map((item) => item.trim()).filter(Boolean);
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
  }
  const result = { ...emptySocialLinks };
  const tokens = trimmed.split(/[\n,;]+/).map((item) => item.trim()).filter(Boolean);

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

function FilmForm() {
  const { register, handleSubmit, watch, setValue, getValues, setError, reset, formState: { errors } } = useForm({
    defaultValues: { subtitles_source: "upload" }
  });
  const [submitStatus, setSubmitStatus] = useState("");
  const [submitIssues, setSubmitIssues] = useState([]);
  const [submitProgress, setSubmitProgress] = useState(null);
  const [submitProgressMessage, setSubmitProgressMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const searchParams = useMemo(
    () => new URLSearchParams(location.search),
    [location.search]
  );
  const subtitlesSource = watch("subtitles_source", "upload");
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

  const setProgressState = (progressValue, message) => {
    const parsed = Number(progressValue);
    if (Number.isFinite(parsed)) {
      const bounded = Math.max(0, Math.min(100, Math.round(parsed)));
      setSubmitProgress(bounded);
    }
    if (message) {
      setSubmitProgressMessage(message);
    }
  };

  const parseJsonSafe = (raw) => {
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  };

  const startAsyncSubmission = ({ formData, userId }) =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/films-submissions/submit-async");
      xhr.setRequestHeader("x-user-id", String(userId));
      xhr.responseType = "json";

      xhr.upload.onprogress = (event) => {
        if (!event.lengthComputable || event.total <= 0) return;
        const percent = Math.floor((event.loaded / event.total) * 100);
        const mapped = Math.min(35, Math.max(2, Math.floor(percent * 0.35)));
        setProgressState(mapped, `Envoi du fichier vers le serveur (${percent}%)`);
      };

      xhr.onerror = () => {
        reject(new Error("Erreur réseau pendant l'envoi du fichier."));
      };

      xhr.onload = () => {
        let rawText = "";
        let payload =
          xhr.response && typeof xhr.response === "object" ?
            xhr.response :
            null;

        if (!payload) {
          try {
            rawText = typeof xhr.responseText === "string" ? xhr.responseText : "";
          } catch {
            rawText = "";
          }
          payload = parseJsonSafe(rawText);
        }

        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(payload || {});
          return;
        }

        const message =
          payload?.message ||
          payload?.error ||
          rawText ||
          `HTTP ${xhr.status}`;
        reject(new Error(message));
      };

      xhr.send(formData);
    });

  const wait = (ms) =>
    new Promise((resolve) => {
      setTimeout(resolve, ms);
    });

  const pollSubmissionTask = async ({ taskId, userId }) => {
    const timeoutAt = Date.now() + 60 * 60 * 1000; // 60 min

    while (Date.now() < timeoutAt) {
      const response = await fetch(
        `/api/films-submissions/submit-status/${encodeURIComponent(taskId)}`,
        {
          headers: {
            "x-user-id": String(userId),
          },
        }
      );

      const raw = await response.text();
      const payload = parseJsonSafe(raw) || {};

      if (!response.ok) {
        const message =
          payload?.message ||
          payload?.error ||
          raw ||
          `HTTP ${response.status}`;
        throw new Error(message);
      }

      if (Number.isFinite(Number(payload?.progress))) {
        const progress = Number(payload.progress);
        setProgressState(Math.max(35, progress), payload?.message);
      } else if (payload?.message) {
        setProgressState(undefined, payload.message);
      }

      if (payload?.status === "completed") {
        return payload?.result?.payload || payload?.result || payload;
      }

      if (payload?.status === "failed") {
        const taskError = payload?.error || {};
        const detailIssues = Array.isArray(taskError?.details) ?
          taskError.details.map((item) => `${item.path || "champ"}: ${item.message || "invalide"}`) :
          [];
        const fieldIssues = Array.isArray(taskError?.fields) ?
          taskError.fields.map((field) => `Champ manquant: ${field}`) :
          [];
        const moderationIssues = [
          taskError?.reason ? `Vérification YouTube: ${taskError.reason}` : null,
          ...(Array.isArray(taskError?.warnings) ? taskError.warnings : []),
        ].filter(Boolean);
        const allIssues = [...detailIssues, ...fieldIssues, ...moderationIssues];
        if (allIssues.length) {
          setSubmitIssues(allIssues);
        }

        const message = taskError?.message || payload?.message || "Soumission refusée.";
        throw new Error(message);
      }

      await wait(1000);
    }

    throw new Error("Le traitement est trop long. Merci de réessayer dans quelques instants.");
  };

  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true);
      setSubmitStatus("");
      setSubmitProgress(null);
      setSubmitProgressMessage("");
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

      const parsed = FilmFormSchema.safeParse({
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

      const hasVideoFile = Boolean(data.video && data.video.length);
      const videoMissing = !isEditMode && !hasVideoFile;

      if (missing || videoMissing) {
        toast.error("Vous devez remplir tous les champs obligatoires");
        setSubmitStatus("Vous devez remplir tous les champs obligatoires");
        return;
      }
      const formData = new FormData();
      const appendIfPresent = (key, value) => {
        if (value === undefined || value === null || value === "") return;
        formData.append(key, value);
      };
      
      appendIfPresent("title", safe.title);
      appendIfPresent("title_en", safe.title_en);
      appendIfPresent("synopsis", safe.synopsis);
      appendIfPresent("synopsis_en", safe.synopsis_en);
      appendIfPresent("year", safe.year);
      appendIfPresent("duration_seconds", safe.duration_seconds);
      appendIfPresent("country", safe.country);
      appendIfPresent("language", safe.language);
      appendIfPresent("original_language", safe.original_language);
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

      const safeCollaborators = collaborators.map((c) => ({
        civility: c.civility,
        fullname: c.fullname,
        profession: c.profession,
        email: c.email,
        mobilephone: c.mobilephone,
      }));
      formData.append("collaborators", JSON.stringify(safeCollaborators));

      if (normalizedAiTools.length) {
        normalizedAiTools.forEach((tool) =>
          formData.append("ai_tools", tool)
        );
      }

      if (data.poster && data.poster.length) {
        formData.append("poster", data.poster[0]);
      }
      if (data.video && data.video.length) {
        formData.append("video", data.video[0]);
      }
      if (data.subtitles && data.subtitles.length) {
        formData.append("subtitles", data.subtitles[0]);
      }
      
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

      const storedUserId = localStorage.getItem("marsai_user_id");
      const userId = userIdFromQuery || storedUserId;
      if (!userId) {
        throw new Error("Veuillez vous inscrire avant de soumettre un film.");
      }
      if (!isEditMode) {
        setProgressState(2, "Préparation de l'envoi...");
        const startPayload = await startAsyncSubmission({ formData, userId });
        const taskId = String(startPayload?.task_id || "").trim();
        if (!taskId) {
          throw new Error(startPayload?.message || "Impossible de démarrer la soumission.");
        }

        setProgressState(
          Number.isFinite(Number(startPayload?.progress)) ?
            Number(startPayload.progress) :
            35,
          startPayload?.message || "Upload YouTube en cours..."
        );

        const finalPayload = await pollSubmissionTask({ taskId, userId });
        console.log("Film envoyé:", finalPayload);

        setProgressState(100, "Soumission terminée.");
        setSubmitStatus("Film soumis avec succès !");
        setSubmitIssues([]);
        navigate("/director");
        return;
      }

      const res = await fetch(`/api/films/${filmId}`, {
        method: "PATCH",
        headers: {
          "x-user-id": userId
        },
        body: formData
      });

      if (!res.ok) {
        const raw = await res.text();
        const errorPayload = parseJsonSafe(raw);

        const detailIssues = Array.isArray(errorPayload?.details) ?
          errorPayload.details.map((item) => `${item.path || "champ"}: ${item.message || "invalide"}`) :
          [];
        const fieldIssues = Array.isArray(errorPayload?.fields) ?
          errorPayload.fields.map((field) => `Champ manquant: ${field}`) :
          [];
        const moderationIssues = [
          errorPayload?.reason ? `Vérification YouTube: ${errorPayload.reason}` : null,
          ...(Array.isArray(errorPayload?.warnings) ? errorPayload.warnings : []),
        ].filter(Boolean);
        const allIssues = [...detailIssues, ...fieldIssues, ...moderationIssues];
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

      if (result?.pending) {
        setSubmitStatus("Demande de modification envoyee a l'administration.");
      } else {
        setSubmitStatus("Film modifie avec succes !");
      }
      setSubmitIssues([]);
      navigate("/director");
    } catch (err) {
      console.error("Erreur fetch:", err);
      setSubmitStatus("❌ " + err.message);
    } finally {
      setIsSubmitting(false);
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
          fetch(`/api/users/${userId}`)
        ]);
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
    <div className="min-h-screen bg-gray-100 p-8 font-sans text-gray-900 max-[475px]:w-100%">
      <Header directorProfile={directorProfile} />

      {/* Title Section */}
      <section className="mb-12 bg-gray-200 py-8 rounded-lg">
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-3 mb-4">
            <img src="test.png" alt={t("appel à projets")} className="h-8 w-auto" />
            <div className="uppercase text-xs text-[#FF5845] drop-shadow-sm  tracking-widest">
              {t("APPEL À PROJETS 2026")}
            </div>
          </div>

          <h1 className="text-5xl font-extrabold mb-2">
            {isEditMode ? t("MODIFIER UN ") : t("SOUMETTRE UN ")}
            <span className="text-[#246BAD] drop-shadow-sm">{t("FILM")}</span>
          </h1>

          <p className="mb-4 text-gray-600 py-4 max-w-md">
            {isEditMode 
              ? t("Mettez a jour les informations de votre film. Les champs marques par une etoile (*) sont obligatoires.") 
              : t("Transmettez les elements techniques, l'usage de l'IA et la composition de votre equipe. Tous les champs marques par une etoile (*) sont obligatoires.")}
          </p>
        </div>
      </section>

      {/* Form */}
      <form
        onSubmit={handleSubmit(onSubmit, onInvalid)}
        className="max-w-5xl mx-auto space-y-8"
        noValidate
      >
        {submitIssues.length ? (
          <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p className="font-semibold">{t("Champs à corriger :")}</p>
            <ul className="mt-2 list-disc pl-5">
              {submitIssues.map((message, index) => (
                <li key={`${index}-${message}`}>{message}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <FilmIdentity 
          register={register}
          errors={errors}
          musicCredits={musicCredits}
          musicInput={musicInput}
          setMusicInput={setMusicInput}
          addMusicCredit={addMusicCredit}
          removeMusicCredit={removeMusicCredit}
        />

        <MediaDiffusion 
          register={register}
          subtitlesSource={subtitlesSource}
          posterPreview={posterPreview}
          setPosterPreview={setPosterPreview}
          isEditMode={isEditMode}
        />

        <Technology 
          register={register}
          errors={errors}
          aiStackQuery={aiStackQuery}
          setAiStackQuery={setAiStackQuery}
          aiStackOpen={aiStackOpen}
          setAiStackOpen={setAiStackOpen}
          aiStackSelected={aiStackSelected}
          filteredAiTools={filteredAiTools}
          addAiStackTool={addAiStackTool}
          removeAiStackTool={removeAiStackTool}
        />

        <Team 
          register={register}
          errors={errors}
          collaborators={collaborators}
          newCollaborator={newCollaborator}
          setNewCollaborator={setNewCollaborator}
          handleAddCollaborator={handleAddCollaborator}
          handleRemoveCollaborator={handleRemoveCollaborator}
        />

        <Certification 
          register={register}
          errors={errors}
        />

        {/* Footer */}
        <div className="text-center text-xs italic text-gray-600 mt-6">
          {t("En soumettant, vous certifiez détenir les droits d'auteur de cette œuvre.")}
        </div>

        {submitProgress !== null ? (
          <div className="rounded-md border border-blue-200 bg-blue-50 p-4">
            <div className="mb-2 flex items-center justify-between text-xs font-semibold text-blue-800">
              <span>{submitProgressMessage || t("Traitement en cours...")}</span>
              <span>{Math.round(submitProgress)}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-blue-100">
              <div
                className="h-full rounded-full bg-[#246BAD] transition-all duration-300"
                style={{ width: `${Math.max(0, Math.min(100, submitProgress))}%` }}
              />
            </div>
          </div>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="block mx-auto mt-6 px-10 py-3 rounded-md bg-[#246BAD] drop-shadow-sm-600 text-white text-sm font-semibold hover:bg-[#FF5845] drop-shadow-sm-700 transition"
        >
          {isSubmitting ?
            t("Envoi en cours...") :
            isEditMode ?
              t("Enregistrer les modifications") :
              t("Finaliser ma soumission")}
        </button>

        {submitStatus && (
          <p className="mt-4 text-center font-semibold text-green-600">{submitStatus}</p>
        )}
      </form>
    </div>
  );
}

export default FilmForm;
