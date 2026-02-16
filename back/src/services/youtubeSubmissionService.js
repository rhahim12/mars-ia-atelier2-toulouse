import fs from 'fs';
import { stat } from 'fs/promises';

const YOUTUBE_UPLOAD_ENDPOINT = 'https://www.googleapis.com/upload/youtube/v3/videos';
const YOUTUBE_VIDEOS_ENDPOINT = 'https://www.googleapis.com/youtube/v3/videos';
const GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';

const toIntOrDefault = (value, fallback) => {
  const parsed = Number.parseInt(String(value ?? ''), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return parsed;
};

const delay = (ms) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const parseJsonSafe = async (response) => {
  try {
    return await response.json();
  } catch {
    return null;
  }
};

const emitProgress = (onProgress, payload) => {
  if (typeof onProgress !== 'function') return;
  onProgress(payload);
};

const buildServiceError = ({ code, message, httpStatus }) => {
  const error = new Error(message || 'Unexpected YouTube service error');
  error.code = code || 'YOUTUBE_SERVICE_ERROR';
  error.httpStatus = Number(httpStatus) || 503;
  return error;
};

const parseGoogleApiError = (json, fallbackStatus) => {
  const topMessage = json?.error?.message || null;
  const first = Array.isArray(json?.error?.errors) ? json.error.errors[0] : null;
  const reason = first?.reason || null;
  const message = first?.message || topMessage || `HTTP ${fallbackStatus}`;
  return { reason, message };
};

const isValidVideoId = (value) => /^[A-Za-z0-9_-]{11}$/.test(String(value || '').trim());

const extractYoutubeVideoId = (input) => {
  const raw = String(input || '').trim();
  if (!raw) return null;
  if (isValidVideoId(raw)) return raw;

  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase().replace(/^www\./, '');

    if (host === 'youtu.be') {
      const candidate = url.pathname.split('/').filter(Boolean)[0] || '';
      return isValidVideoId(candidate) ? candidate : null;
    }

    if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      if (url.pathname === '/watch') {
        const candidate = url.searchParams.get('v') || '';
        return isValidVideoId(candidate) ? candidate : null;
      }

      const parts = url.pathname.split('/').filter(Boolean);
      if (parts.length >= 2 && ['embed', 'shorts', 'live'].includes(parts[0])) {
        const candidate = parts[1];
        return isValidVideoId(candidate) ? candidate : null;
      }
    }
  } catch {
    // fall through to regex extraction
  }

  const regexMatch = raw.match(/(?:v=|\/)([A-Za-z0-9_-]{11})(?:[?&#/]|$)/);
  return regexMatch ? regexMatch[1] : null;
};

const looksLikeYoutubeReference = (input) => {
  const raw = String(input || '').trim();
  if (!raw) return false;
  if (isValidVideoId(raw)) return true;
  return /(?:youtu\.be|youtube\.com|youtube-nocookie\.com)/i.test(raw);
};

const ensureYoutubeUploadConfig = () => {
  const required = [
    'YOUTUBE_CLIENT_ID',
    'YOUTUBE_CLIENT_SECRET',
    'YOUTUBE_REFRESH_TOKEN',
  ];
  const missing = required.filter((key) => !String(process.env[key] || '').trim());
  if (missing.length) {
    return {
      ok: false,
      status: 'CONFIG_MISSING',
      reason: `Configuration YouTube incomplète: ${missing.join(', ')}`,
    };
  }
  return { ok: true };
};

const getOAuthAccessToken = async () => {
  const payload = new URLSearchParams({
    client_id: process.env.YOUTUBE_CLIENT_ID,
    client_secret: process.env.YOUTUBE_CLIENT_SECRET,
    refresh_token: process.env.YOUTUBE_REFRESH_TOKEN,
    grant_type: 'refresh_token',
  });

  const response = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: payload.toString(),
  });

  const json = await parseJsonSafe(response);
  if (!response.ok || !json?.access_token) {
    const detail = json?.error_description || json?.error || `HTTP ${response.status}`;
    throw buildServiceError({
      code: 'YOUTUBE_OAUTH_FAILED',
      message: `Impossible d'obtenir un token OAuth YouTube: ${detail}`,
      httpStatus: response.status === 400 || response.status === 401 ? 401 : 503,
    });
  }

  return String(json.access_token);
};

const buildUploadMetadata = ({ title, synopsis }) => {
  const privacyStatus = String(process.env.YOUTUBE_UPLOAD_PRIVACY_STATUS || 'unlisted').trim() || 'unlisted';
  const categoryId = String(process.env.YOUTUBE_UPLOAD_CATEGORY_ID || '1').trim() || '1';
  const language = String(process.env.YOUTUBE_UPLOAD_DEFAULT_LANGUAGE || 'fr').trim() || 'fr';
  const selfDeclaredMadeForKids = String(process.env.YOUTUBE_UPLOAD_MADE_FOR_KIDS || 'false').trim().toLowerCase() === 'true';

  return {
    snippet: {
      title: String(title || '').slice(0, 100).trim() || 'Film soumis via Mars.AI',
      description: String(synopsis || '').slice(0, 5000),
      categoryId,
      defaultLanguage: language,
      defaultAudioLanguage: language,
    },
    status: {
      privacyStatus,
      selfDeclaredMadeForKids,
    },
  };
};

const initYouTubeResumableUpload = async ({
  accessToken,
  metadata,
  fileSize,
  mimeType,
}) => {
  const endpoint = new URL(YOUTUBE_UPLOAD_ENDPOINT);
  endpoint.searchParams.set('part', 'snippet,status');
  endpoint.searchParams.set('uploadType', 'resumable');

  const response = await fetch(endpoint.toString(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Length': String(fileSize),
      'X-Upload-Content-Type': mimeType || 'video/mp4',
    },
    body: JSON.stringify(metadata),
  });

  const uploadUrl = response.headers.get('location');
  if (!response.ok || !uploadUrl) {
    const json = await parseJsonSafe(response);
    const parsed = parseGoogleApiError(json, response.status);
    const isChannelMissing = ['youtubeSignupRequired', 'channelNotFound'].includes(parsed.reason);
    const reasonLower = String(parsed.reason || '').toLowerCase();
    const messageLower = String(parsed.message || '').toLowerCase();
    const isUploadLimitExceeded =
      reasonLower === 'uploadlimitexceeded' ||
      messageLower.includes('exceeded the number of videos they may upload') ||
      messageLower.includes('upload limit');
    const isUnauthorized = response.status === 401 || response.status === 403;
    const code = isChannelMissing
      ? 'YOUTUBE_CHANNEL_NOT_ACTIVATED'
      : isUploadLimitExceeded
        ? 'YOUTUBE_UPLOAD_LIMIT_EXCEEDED'
        : isUnauthorized
          ? 'YOUTUBE_UNAUTHORIZED'
          : 'YOUTUBE_UPLOAD_INIT_FAILED';

    const message = isChannelMissing
      ? "La chaîne YouTube n'est pas activée pour ce compte Google."
      : isUploadLimitExceeded
        ? "Limite d'upload YouTube atteinte pour ce compte. Attendez la remise à zéro du quota YouTube ou utilisez une autre chaîne."
        : `Impossible d'initialiser l'upload YouTube: ${parsed.message}`;

    throw buildServiceError({
      code,
      message,
      httpStatus: isChannelMissing ? 412 : isUploadLimitExceeded ? 429 : isUnauthorized ? 401 : 503,
    });
  }

  return uploadUrl;
};

const uploadVideoBinary = async ({ uploadUrl, filePath, fileSize, mimeType, onProgress }) => {
  const fileStats = await stat(filePath);
  const contentLength = Number.isFinite(fileSize) && fileSize > 0 ? fileSize : fileStats.size;
  const stream = fs.createReadStream(filePath);
  let uploadedBytes = 0;
  let lastPercent = -1;
  let lastEmitTs = 0;

  stream.on('data', (chunk) => {
    uploadedBytes += chunk.length;
    if (!contentLength) return;

    const percent = Math.min(100, Math.floor((uploadedBytes / contentLength) * 100));
    const now = Date.now();
    const shouldEmit = percent !== lastPercent && (percent - lastPercent >= 1 || now - lastEmitTs >= 350);
    if (!shouldEmit) return;

    lastPercent = percent;
    lastEmitTs = now;
    emitProgress(onProgress, {
      stage: 'youtube_upload',
      progress: 50 + Math.floor(percent * 0.35),
      message: `Upload YouTube en cours (${percent}%)`,
      meta: {
        uploadedBytes,
        totalBytes: contentLength,
        percent,
      },
    });
  });

  const response = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': mimeType || 'video/mp4',
      'Content-Length': String(contentLength),
    },
    duplex: 'half',
    body: stream,
  });

  const json = await parseJsonSafe(response);
  if (!response.ok || !json?.id) {
    const parsed = parseGoogleApiError(json, response.status);
    throw buildServiceError({
      code: 'YOUTUBE_UPLOAD_BINARY_FAILED',
      message: `Upload YouTube échoué: ${parsed.message}`,
      httpStatus: response.status === 401 || response.status === 403 ? 401 : 503,
    });
  }

  return String(json.id);
};

const fetchYouTubeVideoDetails = async ({ accessToken, videoId }) => {
  const endpoint = new URL(YOUTUBE_VIDEOS_ENDPOINT);
  endpoint.searchParams.set('part', 'status,contentDetails,snippet');
  endpoint.searchParams.set('id', videoId);

  const response = await fetch(endpoint.toString(), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });

  const json = await parseJsonSafe(response);
  if (!response.ok) {
    const parsed = parseGoogleApiError(json, response.status);
    throw buildServiceError({
      code: 'YOUTUBE_FETCH_DETAILS_FAILED',
      message: `Lecture YouTube impossible: ${parsed.message}`,
      httpStatus: response.status === 401 || response.status === 403 ? 401 : 503,
    });
  }

  const item = Array.isArray(json?.items) ? json.items[0] : null;
  return item || null;
};

const evaluateYouTubeChecks = (item) => {
  if (!item) {
    return {
      approved: false,
      status: 'REJECTED',
      reason: 'Vidéo YouTube introuvable après upload.',
      checks: {},
      warnings: [],
      terminal: true,
    };
  }

  const status = item.status || {};
  const contentDetails = item.contentDetails || {};
  const uploadStatus = String(status.uploadStatus || '').trim();
  const license = String(status.license || '').trim() || null;
  const licensedContent = contentDetails.licensedContent === true;
  const ageRestricted = contentDetails?.contentRating?.ytRating === 'ytAgeRestricted';
  const madeForKids = Boolean(status.madeForKids || status.selfDeclaredMadeForKids);
  const embeddable = status.embeddable !== false;
  const regionBlocked = Array.isArray(contentDetails?.regionRestriction?.blocked) &&
    contentDetails.regionRestriction.blocked.length > 0;

  const checks = {
    uploadStatus: uploadStatus || null,
    privacyStatus: status.privacyStatus || null,
    embeddable,
    ageRestricted,
    madeForKids,
    licensedContent,
    license,
    rejectionReason: status.rejectionReason || null,
    failureReason: status.failureReason || null,
    regionBlocked,
  };

  if (['uploaded', 'processing'].includes(uploadStatus)) {
    return {
      approved: false,
      status: 'PENDING_REVIEW',
      reason: `Analyse YouTube en cours (${uploadStatus}).`,
      checks,
      warnings: [],
      terminal: false,
    };
  }

  if (['rejected', 'failed', 'deleted'].includes(uploadStatus)) {
    return {
      approved: false,
      status: 'REJECTED',
      reason: status.rejectionReason || status.failureReason || `Upload status=${uploadStatus}`,
      checks,
      warnings: [],
      terminal: true,
    };
  }

  const rejectionReasons = [];
  if (!embeddable) rejectionReasons.push('Embedding YouTube désactivé.');
  if (ageRestricted) rejectionReasons.push('Vidéo YouTube restreinte par âge.');
  if (madeForKids) rejectionReasons.push('Vidéo marquée "made for kids".');
  if (regionBlocked) rejectionReasons.push('Vidéo bloquée dans certaines régions.');
  if (licensedContent && license !== 'creativeCommon') {
    rejectionReasons.push('Contenu sous droits détecté par YouTube.');
  }

  if (rejectionReasons.length) {
    return {
      approved: false,
      status: 'REJECTED',
      reason: rejectionReasons.join(' '),
      checks,
      warnings: [],
      terminal: true,
    };
  }

  return {
    approved: true,
    status: 'APPROVED',
    reason: 'Upload YouTube validé et contrôle automatique passé.',
    checks,
    warnings: [
      "Le contrôle des droits d'auteur n'est pas exhaustif via l'API publique YouTube.",
    ],
    terminal: true,
  };
};

export const uploadVideoAndReviewForSubmission = async ({
  filePath,
  originalFilename,
  fileSize,
  mimeType,
  title,
  synopsis,
  onProgress,
}) => {
  const config = ensureYoutubeUploadConfig();
  if (!config.ok) {
    emitProgress(onProgress, {
      stage: 'youtube_config',
      progress: 40,
      message: config.reason,
    });
    return {
      approved: false,
      status: 'CONFIG_MISSING',
      reason: config.reason,
      videoId: null,
      videoUrl: null,
      checks: {},
      warnings: [],
      httpStatus: 503,
    };
  }

  try {
    emitProgress(onProgress, {
      stage: 'youtube_auth',
      progress: 40,
      message: 'Authentification YouTube en cours...',
    });
    const accessToken = await getOAuthAccessToken();
    const metadata = buildUploadMetadata({ title, synopsis });
    emitProgress(onProgress, {
      stage: 'youtube_init',
      progress: 48,
      message: "Initialisation de l'upload YouTube...",
    });
    const uploadUrl = await initYouTubeResumableUpload({
      accessToken,
      metadata,
      fileSize,
      mimeType,
    });
    emitProgress(onProgress, {
      stage: 'youtube_upload',
      progress: 50,
      message: 'Upload YouTube en cours (0%)',
    });

    const videoId = await uploadVideoBinary({
      uploadUrl,
      filePath,
      fileSize,
      mimeType,
      onProgress,
    });
    emitProgress(onProgress, {
      stage: 'youtube_uploaded',
      progress: 88,
      message: 'Vidéo envoyée à YouTube. Vérification en cours...',
    });

    const maxAttempts = toIntOrDefault(process.env.YOUTUBE_REVIEW_MAX_ATTEMPTS, 8);
    const pollMs = toIntOrDefault(process.env.YOUTUBE_REVIEW_POLL_MS, 5000);

    let review = null;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      emitProgress(onProgress, {
        stage: 'youtube_review',
        progress: 88 + Math.floor((attempt / maxAttempts) * 10),
        message: `Contrôle YouTube (${attempt}/${maxAttempts})...`,
      });
      const item = await fetchYouTubeVideoDetails({ accessToken, videoId });
      review = evaluateYouTubeChecks(item);
      if (review.terminal) break;
      if (attempt < maxAttempts) {
        await delay(pollMs);
      }
    }

    if (!review) {
      review = {
        approved: false,
        status: 'ERROR',
        reason: 'Analyse YouTube non disponible.',
        checks: {},
        warnings: [],
      };
    }

    emitProgress(onProgress, {
      stage: 'youtube_review_done',
      progress: review.approved ? 99 : 95,
      message: review.approved
        ? 'Contrôle YouTube validé.'
        : 'Contrôle YouTube terminé avec refus.',
    });

    return {
      approved: Boolean(review.approved),
      status: review.status,
      reason: review.reason,
      videoId,
      videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
      checks: review.checks,
      warnings: Array.isArray(review.warnings) ? review.warnings : [],
      originalFilename: originalFilename || null,
      httpStatus: review.status === 'PENDING_REVIEW' ? 409 : 400,
    };
  } catch (error) {
    const statusCode = Number(error?.httpStatus) || 503;
    emitProgress(onProgress, {
      stage: 'youtube_error',
      progress: 90,
      message: error?.message || 'Erreur YouTube inconnue.',
    });
    return {
      approved: false,
      status: String(error?.code || 'ERROR'),
      reason: error?.message || 'Erreur YouTube inconnue.',
      videoId: null,
      videoUrl: null,
      checks: {},
      warnings: [],
      httpStatus: statusCode,
    };
  }
};

export const deleteUploadedYouTubeVideo = async ({ videoId, videoUrl } = {}) => {
  const source = String(videoId || videoUrl || '').trim();
  if (!source) {
    return {
      deleted: false,
      skipped: true,
      reason: 'NO_VIDEO_REFERENCE',
      videoId: null,
    };
  }

  const resolvedVideoId = extractYoutubeVideoId(source);
  if (!resolvedVideoId) {
    if (!looksLikeYoutubeReference(source)) {
      return {
        deleted: false,
        skipped: true,
        reason: 'NOT_YOUTUBE_REFERENCE',
        videoId: null,
      };
    }

    throw buildServiceError({
      code: 'YOUTUBE_VIDEO_ID_INVALID',
      message: "Impossible d'identifier la vidéo YouTube à supprimer.",
      httpStatus: 400,
    });
  }

  const config = ensureYoutubeUploadConfig();
  if (!config.ok) {
    throw buildServiceError({
      code: 'YOUTUBE_CONFIG_MISSING',
      message: config.reason,
      httpStatus: 503,
    });
  }

  const accessToken = await getOAuthAccessToken();
  const endpoint = new URL(YOUTUBE_VIDEOS_ENDPOINT);
  endpoint.searchParams.set('id', resolvedVideoId);

  const response = await fetch(endpoint.toString(), {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });

  if (response.status === 204) {
    return {
      deleted: true,
      skipped: false,
      alreadyDeleted: false,
      videoId: resolvedVideoId,
    };
  }

  const json = await parseJsonSafe(response);
  const parsed = parseGoogleApiError(json, response.status);
  const notFoundReason = parsed.reason === 'videoNotFound' || parsed.reason === 'notFound';
  if (response.status === 404 || notFoundReason) {
    return {
      deleted: true,
      skipped: false,
      alreadyDeleted: true,
      videoId: resolvedVideoId,
    };
  }

  const isUnauthorized = response.status === 401 || response.status === 403;
  throw buildServiceError({
    code: isUnauthorized ? 'YOUTUBE_UNAUTHORIZED' : 'YOUTUBE_DELETE_FAILED',
    message: `Suppression YouTube impossible: ${parsed.message}`,
    httpStatus: isUnauthorized ? 401 : 503,
  });
};
