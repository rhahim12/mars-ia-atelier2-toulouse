import { getComiteDashboard } from '../services/ComiteServices.js';

const serializeFilms = (films) =>
  films.map((film) => (typeof film?.toJSON === 'function' ? film.toJSON() : film));

const parseUserId = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

export async function dashboard(req, res, next) {
  try {
    const isDev = process.env.NODE_ENV !== 'production';
    const userId =
      req?.user?.id ??
      (isDev ? parseUserId(req.query.user_id ?? req.body?.user_id) : null);

    if (userId == null) {
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'user_id required',
      });
    }

    const data = await getComiteDashboard(userId);
    return res.json({
      counts: data.counts,
      films: serializeFilms(data.films || [])
    });
  } catch (error) {
    return next(error);
  }
}
