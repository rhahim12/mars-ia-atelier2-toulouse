import express from 'express';
import { User, DirectorProfil, sequelize } from '../models/index.js';
import validateRequest from '../middleware/validate.js';
import { z, safeEmail, safeText } from '../validation/common.js';

const router = express.Router();

const loginSchema = z
  .object({
    email: safeEmail,
    password: safeText(128),
  })
  .strict();

const googleAuthSchema = z
  .object({
    credential: safeText(4096),
    action: z.enum(['login', 'register']).optional(),
  })
  .strict();

const parseAllowedGoogleAudiences = () => {
  const merged = [process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_IDS]
    .filter(Boolean)
    .join(',');

  return merged
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

const normalizeNamePart = (value, fallback, max = 80) => {
  const raw = String(value || '').trim();
  if (!raw) return fallback;
  return raw.slice(0, max);
};

const buildDirectorDefaultsFromGoogle = (tokenInfo, email) => {
  const localPart = String(email || 'google.user').split('@')[0] || 'google.user';
  const nameTokens = String(tokenInfo?.name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const guessedFirstName =
    tokenInfo?.given_name || nameTokens[0] || localPart;
  const guessedLastName =
    tokenInfo?.family_name || nameTokens.slice(1).join(' ') || 'Google';

  return {
    first_name: normalizeNamePart(guessedFirstName, 'Google'),
    last_name: normalizeNamePart(guessedLastName, 'User'),
    country: 'Unknown',
    phone: 'N/A',
    school: 'Google',
    social_links: tokenInfo?.picture ? String(tokenInfo.picture) : '',
    birth_date: new Date('2000-01-01T00:00:00.000Z'),
    bio: 'Registered with Google Sign-In',
  };
};

const isDatabaseUnavailableError = (error) => {
  const name = String(error?.name || '');
  const message = String(error?.message || '').toLowerCase();
  if (
    [
      'SequelizeConnectionError',
      'SequelizeHostNotFoundError',
      'SequelizeHostNotReachableError',
      'SequelizeConnectionRefusedError',
    ].includes(name)
  ) {
    return true;
  }

  return /connect|econnrefused|enotfound|eperm|can't connect|connection/.test(message);
};

router.post('/login', validateRequest({ body: loginSchema }), async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'invalid credentials' });
    }

    return res.status(200).json({
      id: user.id,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return res.status(503).json({
        error: 'DATABASE_UNAVAILABLE',
        message: 'Database is unavailable. Verify DB host, credentials, and service status.',
      });
    }
    return res.status(500).json({ error: error.message });
  }
});

router.post('/google', validateRequest({ body: googleAuthSchema }), async (req, res) => {
  try {
    const { credential } = req.body;
    const allowedAudiences = parseAllowedGoogleAudiences();

    if (!allowedAudiences.length) {
      return res.status(503).json({
        error: 'GOOGLE_AUTH_NOT_CONFIGURED',
        message: 'GOOGLE_CLIENT_ID is missing on server.',
      });
    }

    const tokenInfoUrl = new URL('https://oauth2.googleapis.com/tokeninfo');
    tokenInfoUrl.searchParams.set('id_token', credential);
    const googleResponse = await fetch(tokenInfoUrl.toString());
    const tokenInfo = await googleResponse.json().catch(() => null);

    if (!googleResponse.ok || !tokenInfo) {
      return res.status(401).json({
        error: 'GOOGLE_TOKEN_INVALID',
        message: tokenInfo?.error_description || tokenInfo?.error || 'Invalid Google token.',
      });
    }

    const audience = String(tokenInfo.aud || '').trim();
    if (!allowedAudiences.includes(audience)) {
      return res.status(401).json({
        error: 'GOOGLE_AUDIENCE_MISMATCH',
        message: 'Google token audience mismatch.',
      });
    }

    if (String(tokenInfo.email_verified) !== 'true') {
      return res.status(401).json({
        error: 'GOOGLE_EMAIL_NOT_VERIFIED',
        message: 'Google account email is not verified.',
      });
    }

    const email = String(tokenInfo.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({
        error: 'GOOGLE_EMAIL_MISSING',
        message: 'Google token does not contain an email.',
      });
    }

    let user = await User.findOne({ where: { email } });
    let created = false;

    if (!user) {
      const profileDefaults = buildDirectorDefaultsFromGoogle(tokenInfo, email);
      const generatedPassword = `google-oauth:${String(tokenInfo.sub || Date.now())}`.slice(0, 120);

      const createdUser = await sequelize.transaction(async (transaction) => {
        const nextUser = await User.create(
          {
            email,
            password: generatedPassword,
            role: 'director',
          },
          { transaction }
        );

        await DirectorProfil.create(
          {
            user_id: nextUser.id,
            ...profileDefaults,
          },
          { transaction }
        );

        return nextUser;
      });

      user = createdUser;
      created = true;
    } else if (user.role === 'director') {
      const profile = await DirectorProfil.findByPk(user.id);
      if (!profile) {
        const profileDefaults = buildDirectorDefaultsFromGoogle(tokenInfo, email);
        await DirectorProfil.create({
          user_id: user.id,
          ...profileDefaults,
        });
      }
    }

    return res.status(200).json({
      id: user.id,
      email: user.email,
      role: user.role,
      provider: 'google',
      created,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
