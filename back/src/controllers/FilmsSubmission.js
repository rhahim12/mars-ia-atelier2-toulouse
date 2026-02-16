import { unlink } from "fs/promises";
import db from "../models/index.js";
import {
  z,
  safeText,
  safeTextOptional,
  safeLongText,
  safeLongTextOptional,
  safeEmail,
  safeUrlOptional,
  safePhoneOptional,
  booleanLike,
  booleanLikeOptional,
  stringArray,
  jsonArray,
} from "../validation/common.js";
import { uploadVideoAndReviewForSubmission } from "../services/youtubeSubmissionService.js";
import {
  createFilmSubmissionTask,
  updateFilmSubmissionTask,
  completeFilmSubmissionTask,
  failFilmSubmissionTask,
  getFilmSubmissionTask,
} from "../services/filmSubmissionProgressStore.js";

const { Film, User } = db;

const collaboratorSchema = z
  .object({
    civility: safeTextOptional(20),
    fullname: safeText(120),
    profession: safeTextOptional(120),
    email: safeEmail,
    mobilephone: safePhoneOptional,
  })
  .strict();

const filmSubmissionSchema = z
  .object({
    title: safeText(200),
    title_en: safeText(200),
    synopsis: safeLongText(3000),
    synopsis_en: safeLongText(3000),
    year: z.coerce.number().int().min(1900).max(2100),
    duration_seconds: z.coerce.number().int().min(1).max(36000),
    country: safeText(80),
    language: safeText(80),
    original_language: safeText(80),
    video_url: safeUrlOptional,
    music_credits: safeLongText(2000),
    director_first_name: safeText(80),
    director_last_name: safeText(80),
    director_email: safeEmail,
    director_phone: safePhoneOptional,
    director_social_links: safeLongText(1000),
    ai_classification: safeText(80),
    ai_stack: safeLongText(1500),
    ai_methodology: safeLongText(2000),
    subtitles_source: z.enum(["upload", "mediawen"]).optional(),
    subtitles_mediawen_ref: safeTextOptional(300),
    rights_confirmed: booleanLike,
    promo_consent: booleanLikeOptional,
    rules_acceptation: booleanLike,
    ai_tools: stringArray(safeText(80)).optional(),
    "ai_tools[]": stringArray(safeText(80)).optional(),
    collaborators: jsonArray(collaboratorSchema).optional(),
  })
  .strict();

const toBoolean = (value) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    return ["true", "1", "yes", "on"].includes(normalized);
  }
  return false;
};

const toNullableNumber = (value) => {
  if (value === undefined || value === null || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
};

const toNullableString = (value) => {
  if (value === undefined || value === null) return null;
  const str = String(value).trim();
  if (!str || str === "undefined" || str === "null") return null;
  return str;
};

const toSqlTime = (date = new Date()) => {
  const pad = (value) => String(value).padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

const deleteFileQuietly = async (filePath) => {
  if (!filePath) return;
  try {
    await unlink(filePath);
  } catch {
    // ignore cleanup errors
  }
};

const reportProgress = (req, payload) => {
  const callback = req?.progressReporter;
  if (typeof callback !== "function") return;
  callback(payload);
};

const normalizeErrorPayload = (payload, statusCode) => {
  if (payload && typeof payload === "object") {
    return {
      statusCode,
      message: payload.message || payload.error || "Soumission échouée.",
      reason: payload.reason || null,
      details: Array.isArray(payload.details) ? payload.details : [],
      fields: Array.isArray(payload.fields) ? payload.fields : [],
      warnings: Array.isArray(payload.warnings) ? payload.warnings : [],
      checks: payload.checks && typeof payload.checks === "object" ? payload.checks : {},
      error: payload.error || null,
      status: payload.status || null,
    };
  }

  return {
    statusCode,
    message: "Soumission échouée.",
    reason: null,
    details: [],
    fields: [],
    warnings: [],
    checks: {},
    error: null,
    status: null,
  };
};

const executeSubmitFilmWithMockResponse = (req) =>
  new Promise((resolve, reject) => {
    const mockRes = {
      _status: 200,
      status(code) {
        this._status = Number(code) || 500;
        return this;
      },
      json(payload) {
        resolve({
          statusCode: this._status || 200,
          payload,
        });
        return this;
      },
    };

    Promise.resolve(submitFilm(req, mockRes)).catch(reject);
  });

export const submitFilm = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Non autorisé" });
    }

    reportProgress(req, {
      stage: "validation",
      progress: 8,
      message: "Validation du formulaire...",
    });

    const parsed = filmSubmissionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: "VALIDATION_ERROR",
        details: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      });
    }
    req.body = parsed.data;

    reportProgress(req, {
      stage: "validation",
      progress: 15,
      message: "Formulaire validé.",
    });

    const {
      title,
      title_en,
      synopsis,
      synopsis_en,
      year,
      duration_seconds,
      country,
      language,
      original_language,
      video_url,
      music_credits,
      director_first_name,
      director_last_name,
      director_email,
      director_phone,
      director_social_links,
      ai_classification,
      ai_stack,
      ai_methodology,
      subtitles_source,
      subtitles_mediawen_ref,
      rights_confirmed,
      promo_consent,
      rules_acceptation,
      collaborators,
      ai_tools,
      "ai_tools[]": ai_tools_alt,
    } = req.body;

    const rightsConfirmed = toBoolean(rights_confirmed);
    const rulesAccepted = toBoolean(rules_acceptation);
    const promoConsent = toBoolean(promo_consent);

    if (!rulesAccepted || !rightsConfirmed) {
      return res.status(400).json({
        message: "Certifications obligatoires"
      });
    }

    const poster = req.files?.poster?.[0];
    if (!poster) {
      return res.status(400).json({
        message: "Vignette obligatoire"
      });
    }

    const videoFile = req.files?.video?.[0] || null;
    const videoUrl = toNullableString(video_url);
    if (videoUrl) {
      return res.status(400).json({
        message: "Le lien YouTube manuel n'est plus accepté. Uploadez uniquement un fichier vidéo."
      });
    }
    if (!videoFile) {
      return res.status(400).json({
        message: "Fichier vidéo obligatoire. Il sera uploadé et vérifié automatiquement sur YouTube."
      });
    }

    reportProgress(req, {
      stage: "prepare_files",
      progress: 22,
      message: "Préparation des fichiers...",
    });

    const missingFields = [];
    const requiredStrings = [
      { key: "title", value: toNullableString(title), label: "Titre (FR)" },
      { key: "title_en", value: toNullableString(title_en), label: "Titre (EN)" },
      { key: "synopsis", value: toNullableString(synopsis), label: "Synopsis (FR)" },
      { key: "synopsis_en", value: toNullableString(synopsis_en), label: "Synopsis (EN)" },
      { key: "country", value: toNullableString(country), label: "Pays" },
      { key: "language", value: toNullableString(language), label: "Langue" },
      { key: "original_language", value: toNullableString(original_language), label: "Langue originale" },
      { key: "music_credits", value: toNullableString(music_credits), label: "Droits musique / banques de sons" },
      { key: "director_first_name", value: toNullableString(director_first_name), label: "Prénom réalisateur" },
      { key: "director_last_name", value: toNullableString(director_last_name), label: "Nom réalisateur" },
      { key: "director_email", value: toNullableString(director_email), label: "Email réalisateur" },
      { key: "director_social_links", value: toNullableString(director_social_links), label: "Liens réseaux sociaux" },
      { key: "ai_classification", value: toNullableString(ai_classification), label: "Classification IA" },
      { key: "ai_stack", value: toNullableString(ai_stack), label: "Stack IA" },
      { key: "ai_methodology", value: toNullableString(ai_methodology), label: "Méthodologie IA" },
    ];
    requiredStrings.forEach((field) => {
      if (!field.value) missingFields.push(field.label);
    });
    const durationValue = toNullableNumber(duration_seconds);
    const yearValue = toNullableNumber(year);
    if (!durationValue) missingFields.push("Durée");
    if (!yearValue) missingFields.push("Année");
    if (missingFields.length) {
      return res.status(400).json({
        message: "Champs obligatoires manquants",
        fields: missingFields,
      });
    }

    const normalizedSubtitlesSource = toNullableString(subtitles_source);
    const normalizedSubtitlesMediawenRef = toNullableString(subtitles_mediawen_ref);
    const subtitlesFile = req.files?.subtitles?.[0] || null;
    if (normalizedSubtitlesSource === "upload" && !subtitlesFile) {
      return res.status(400).json({
        message: "Fichier .SRT obligatoire si l'option sous-titres est 'upload'."
      });
    }
    if (normalizedSubtitlesSource === "mediawen" && !normalizedSubtitlesMediawenRef) {
      return res.status(400).json({
        message: "Référence Mediawen obligatoire si l'option Mediawen est sélectionnée."
      });
    }

    reportProgress(req, {
      stage: "youtube_start",
      progress: 35,
      message: "Upload YouTube en attente...",
    });

    let youtubeReview = null;
    try {
      youtubeReview = await uploadVideoAndReviewForSubmission({
        filePath: videoFile.path,
        originalFilename: videoFile.originalname,
        fileSize: videoFile.size,
        mimeType: videoFile.mimetype,
        title,
        synopsis,
        onProgress: (payload) => reportProgress(req, payload),
      });
    } finally {
      await deleteFileQuietly(videoFile.path);
    }

    if (!youtubeReview?.approved) {
      await Promise.all([
        deleteFileQuietly(poster?.path),
        deleteFileQuietly(subtitlesFile?.path),
      ]);
      return res.status(youtubeReview?.httpStatus || 400).json({
        message: "Soumission refusée: la vérification YouTube a échoué.",
        reason: youtubeReview?.reason || "Verdict YouTube non approuvé.",
        status: youtubeReview?.status || "REJECTED",
        checks: youtubeReview?.checks || {},
        warnings: youtubeReview?.warnings || [],
      });
    }

    reportProgress(req, {
      stage: "persist",
      progress: 96,
      message: "Enregistrement de la soumission...",
    });

    const aiToolsRaw = ai_tools ?? ai_tools_alt ?? [];
    const aiTools = Array.isArray(aiToolsRaw) ? aiToolsRaw : [aiToolsRaw];

    let safeUserId = req.user?.id ?? null;
    if (safeUserId != null) {
      const existingUser = await User.findByPk(safeUserId);
      if (!existingUser) {
        safeUserId = null;
      }
    }

    const film = await Film.create({
      user_id: safeUserId,

      title: toNullableString(title),
      title_en: toNullableString(title_en),
      synopsis: toNullableString(synopsis),
      synopsis_en: toNullableString(synopsis_en),
      year: yearValue,
      duration_seconds: durationValue,
      country: toNullableString(country),
      language: toNullableString(language),
      original_language: toNullableString(original_language),
      video_url: youtubeReview.videoUrl,
      video_file_url: null,

      poster_url: `/uploads/${poster.filename}`,
      subtitles: subtitlesFile ? `/uploads/${subtitlesFile.filename}` : null,
      subtitles_source: normalizedSubtitlesSource || (subtitlesFile ? "upload" : null),
      subtitles_mediawen_ref: normalizedSubtitlesMediawenRef,

      music_credits: toNullableString(music_credits),
      director_first_name: toNullableString(director_first_name),
      director_last_name: toNullableString(director_last_name),
      director_email: toNullableString(director_email),
      director_phone: toNullableString(director_phone),
      director_social_links: toNullableString(director_social_links),

      rights_confirmed: rightsConfirmed,
      promo_consent: promoConsent,
      rules_acceptation: rulesAccepted,
      // Column is TIME in current schema.
      rules_accepted_at: rulesAccepted ? toSqlTime() : null,

      ai_tool_name: aiTools.length ? aiTools.join(", ") : null,
      ai_classification: toNullableString(ai_classification),
      ai_stack: toNullableString(ai_stack),
      ai_methodology: toNullableString(ai_methodology),

      yt_status: youtubeReview.status,
      yt_reason_message: youtubeReview.reason || null,
      selection_status: "SUBMITTED",
      view_count: 0,

      created_at: new Date(),
      updated_at: new Date()
    });

    if (collaborators && Array.isArray(collaborators) && collaborators.length) {
      const qi = db.sequelize.getQueryInterface();
      const collaboratorTable = await qi.describeTable("collaborators");
      const hasMobilePhone = Boolean(collaboratorTable?.mobilephone);

      const rows = collaborators.map((c) => {
        const row = {
          film_id: film.id,
          civility: toNullableString(c.civility),
          fullname: toNullableString(c.fullname),
          profession: toNullableString(c.profession),
          email: toNullableString(c.email),
        };

        if (hasMobilePhone) {
          row.mobilephone = toNullableString(c.mobilephone) || "";
        }

        return row;
      });

      await qi.bulkInsert("collaborators", rows);
    }

    res.status(201).json({
      message: "🎬 Film soumis avec succès",
      film,
      youtube: {
        videoId: youtubeReview.videoId,
        videoUrl: youtubeReview.videoUrl,
        status: youtubeReview.status,
        reason: youtubeReview.reason,
        warnings: youtubeReview.warnings,
      },
    });

    reportProgress(req, {
      stage: "completed",
      progress: 100,
      message: "Soumission terminée.",
    });

  } catch (error) {
    console.error(error);
    const sqlMessage = error?.parent?.sqlMessage || error?.original?.sqlMessage || null;
    const detail = sqlMessage || error?.message || null;
    const statusCode = Number(error?.status || error?.statusCode) || 500;

    res.status(statusCode).json({
      message: statusCode >= 500 ? "Erreur soumission film" : (error?.message || "Soumission refusée"),
      ...(error?.reason ? { reason: error.reason } : {}),
      ...(Array.isArray(error?.details) ? { details: error.details } : {}),
      ...(Array.isArray(error?.fields) ? { fields: error.fields } : {}),
      ...(Array.isArray(error?.warnings) ? { warnings: error.warnings } : {}),
      ...(error?.checks && typeof error.checks === "object" ? { checks: error.checks } : {}),
      ...(error?.status ? { status: error.status } : {}),
      ...(process.env.NODE_ENV !== "production" && detail ? { detail } : {}),
    });
  }
};

export const submitFilmAsync = async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: "Non autorisé" });
  }

  const userId = Number(req.user?.id);
  const task = createFilmSubmissionTask({
    userId: Number.isFinite(userId) ? userId : null,
    initialMessage: "Fichier reçu. Démarrage du traitement...",
  });

  updateFilmSubmissionTask(task.id, {
    progress: 30,
    stage: "received",
    message: "Fichier reçu par le serveur.",
  });

  req.progressReporter = (payload) => {
    const safeProgress = Number.isFinite(Number(payload?.progress)) ? Number(payload.progress) : 30;
    updateFilmSubmissionTask(task.id, {
      status: "processing",
      progress: safeProgress,
      stage: payload?.stage || "processing",
      message: payload?.message || "Traitement en cours...",
    });
  };

  res.status(202).json({
    task_id: task.id,
    status: "processing",
    progress: 30,
    message: "Fichier reçu. Upload YouTube en cours...",
  });

  setImmediate(async () => {
    try {
      const { statusCode, payload } = await executeSubmitFilmWithMockResponse(req);

      if (statusCode >= 200 && statusCode < 300) {
        completeFilmSubmissionTask(task.id, {
          statusCode,
          payload,
        });
        return;
      }

      failFilmSubmissionTask(task.id, normalizeErrorPayload(payload, statusCode));
    } catch (error) {
      failFilmSubmissionTask(task.id, {
        statusCode: Number(error?.status || error?.statusCode) || 500,
        message: error?.message || "Erreur interne pendant la soumission.",
        reason: error?.reason || null,
        details: Array.isArray(error?.details) ? error.details : [],
        fields: Array.isArray(error?.fields) ? error.fields : [],
        warnings: Array.isArray(error?.warnings) ? error.warnings : [],
        checks: error?.checks && typeof error.checks === "object" ? error.checks : {},
      });
    }
  });
};

export const getFilmSubmissionStatus = async (req, res) => {
  const taskId = String(req.params.task_id || "").trim();
  if (!taskId) {
    return res.status(400).json({
      message: "task_id requis",
    });
  }

  const task = getFilmSubmissionTask(taskId);
  if (!task) {
    return res.status(404).json({
      message: "Tâche introuvable",
    });
  }

  const authUserId = Number(req.user?.id);
  if (
    Number.isFinite(task.user_id) &&
    task.user_id > 0 &&
    (!Number.isFinite(authUserId) || authUserId !== task.user_id)
  ) {
    return res.status(403).json({
      message: "Accès refusé à cette tâche.",
    });
  }

  return res.status(200).json({
    task_id: task.id,
    status: task.status,
    progress: task.progress,
    stage: task.stage,
    message: task.message,
    ...(task.status === "completed" ? { result: task.result } : {}),
    ...(task.status === "failed" ? { error: task.error } : {}),
  });
};
