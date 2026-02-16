export default function authMiddleware(req, res, next) {
  if (process.env.NODE_ENV === 'production') {
    return res.status(401).json({ error: 'UNAUTHORIZED', message: 'auth required' });
  }

  if (!req.user) {
    const raw = req.headers['x-user-id'] ?? req.query.user_id ?? req.body?.user_id;
    const userId = Number(raw);
    if (Number.isFinite(userId)) {
      req.user = { id: userId };
    }
  }

  return next();
}
