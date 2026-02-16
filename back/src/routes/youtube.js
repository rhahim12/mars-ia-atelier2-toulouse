import express from 'express';
import validateRequest from '../middleware/validate.js';
import { z, safeTextOptional } from '../validation/common.js';

const router = express.Router();

const youtubeInspectQuerySchema = z
  .object({
    url: safeTextOptional(2048),
    videoId: safeTextOptional(100),
  })
  .strict()
  .refine((value) => Boolean(value.url || value.videoId), {
    message: 'url or videoId is required',
    path: ['url'],
  });

const isValidVideoId = (value) => /^[A-Za-z0-9_-]{11}$/.test(value);

const toNumberOrNull = (value) => {
  if (value === undefined || value === null || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const parseYoutubeDurationToSeconds = (isoDuration) => {
  if (!isoDuration || typeof isoDuration !== 'string') return null;
  const match = isoDuration.match(/^P(?:(\d+)D)?T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return null;
  const days = Number(match[1] || 0);
  const hours = Number(match[2] || 0);
  const minutes = Number(match[3] || 0);
  const seconds = Number(match[4] || 0);
  return ((((days * 24) + hours) * 60) + minutes) * 60 + seconds;
};

const formatDuration = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return null;
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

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

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com' || host === 'youtube-nocookie.com') {
      if (url.pathname === '/watch') {
        const v = url.searchParams.get('v') || '';
        return isValidVideoId(v) ? v : null;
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

router.get('/inspect', validateRequest({ query: youtubeInspectQuerySchema }), async (req, res) => {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'YOUTUBE_API_KEY_MISSING',
      message: 'YouTube API key is not configured on the server.',
    });
  }

  const source = req.query.videoId || req.query.url;
  const videoId = extractYoutubeVideoId(source);

  if (!videoId) {
    return res.status(400).json({
      error: 'INVALID_YOUTUBE_URL',
      message: 'Invalid YouTube URL or video ID.',
    });
  }

  try {
    const endpoint = new URL('https://www.googleapis.com/youtube/v3/videos');
    endpoint.searchParams.set('part', 'snippet,contentDetails,status,statistics');
    endpoint.searchParams.set('id', videoId);
    endpoint.searchParams.set('key', apiKey);

    const ytResponse = await fetch(endpoint.toString());
    const ytPayload = await ytResponse.json().catch(() => null);

    if (!ytResponse.ok) {
      return res.status(502).json({
        error: 'YOUTUBE_API_ERROR',
        message: 'Failed to fetch YouTube video details.',
        details: ytPayload?.error?.message || null,
      });
    }

    const item = Array.isArray(ytPayload?.items) ? ytPayload.items[0] : null;
    if (!item) {
      return res.status(404).json({
        error: 'YOUTUBE_VIDEO_NOT_FOUND',
        message: 'Video not found on YouTube.',
      });
    }

    const durationSeconds = parseYoutubeDurationToSeconds(item.contentDetails?.duration);
    const checks = {
      isPublic: item.status?.privacyStatus === 'public',
      isEmbeddable: item.status?.embeddable !== false,
      isAgeRestricted: item.contentDetails?.contentRating?.ytRating === 'ytAgeRestricted',
      isMadeForKids: Boolean(item.status?.madeForKids || item.status?.selfDeclaredMadeForKids),
    };

    const warnings = [];
    if (!checks.isPublic) warnings.push('Video is not public.');
    if (!checks.isEmbeddable) warnings.push('Embedding is disabled for this video.');
    if (checks.isAgeRestricted) warnings.push('Video is age-restricted on YouTube.');
    if (checks.isMadeForKids) warnings.push('Video is flagged as made for kids.');
    if (item.status?.license && item.status.license !== 'creativeCommon') {
      warnings.push('Standard YouTube license detected. Copyright ownership cannot be verified automatically.');
    }

    return res.status(200).json({
      videoId,
      title: item.snippet?.title || null,
      description: item.snippet?.description || null,
      channelTitle: item.snippet?.channelTitle || null,
      publishedAt: item.snippet?.publishedAt || null,
      thumbnails: item.snippet?.thumbnails || {},
      duration: {
        iso: item.contentDetails?.duration || null,
        seconds: durationSeconds,
        label: formatDuration(durationSeconds),
      },
      statistics: {
        viewCount: toNumberOrNull(item.statistics?.viewCount),
        likeCount: toNumberOrNull(item.statistics?.likeCount),
        commentCount: toNumberOrNull(item.statistics?.commentCount),
      },
      status: {
        privacyStatus: item.status?.privacyStatus || null,
        embeddable: item.status?.embeddable ?? null,
        license: item.status?.license || null,
        madeForKids: item.status?.madeForKids ?? null,
        selfDeclaredMadeForKids: item.status?.selfDeclaredMadeForKids ?? null,
      },
      checks,
      warnings,
      complianceLimits: {
        copyright: 'Cannot be automatically verified via standard YouTube Data API.',
        illegalContent: 'Cannot be automatically verified via standard YouTube Data API.',
      },
    });
  } catch (error) {
    return res.status(500).json({
      error: 'YOUTUBE_INSPECT_FAILED',
      message: error?.message || 'Unexpected server error.',
    });
  }
});

export default router;
