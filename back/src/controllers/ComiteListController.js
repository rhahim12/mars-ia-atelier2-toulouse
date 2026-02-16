import db from '../models/index.js';

const { ComiteList, ComiteListItem, Film } = db;

const DEFAULT_LIST_NAME = 'À discuter';

const parseUserId = (req) => {
  const raw =
    req?.user?.id ??
    req?.headers?.['x-user-id'] ??
    req?.query?.user_id ??
    req?.body?.user_id;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
};

const normalizeName = (value) => String(value ?? '').trim();

const normalizeStatus = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

const isFinalStatus = (status) => {
  const normalized = normalizeStatus(status);
  return ['selected', 'selectionne', 'selectionnee', 'refused', 'refuse', 'refusee', 'rejected'].includes(
    normalized
  );
};

const getDefaultList = async (userId, transaction) => {
  let list = await ComiteList.findOne({
    where: { user_id: userId, is_default: true },
    transaction,
  });
  if (!list) {
    list = await ComiteList.create(
      {
        user_id: userId,
        name: DEFAULT_LIST_NAME,
        is_default: true,
      },
      { transaction }
    );
  }
  return list;
};

export async function listComiteLists(req, res, next) {
  try {
    const userId = parseUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
    }

    await getDefaultList(userId);

    const lists = await ComiteList.findAll({
      where: { user_id: userId },
      order: [
        ['is_default', 'DESC'],
        ['name', 'ASC'],
      ],
    });

    const items = await ComiteListItem.findAll({
      where: { comite_member_id: userId },
      attributes: ['list_id'],
    });

    const counts = items.reduce((acc, item) => {
      acc[item.list_id] = (acc[item.list_id] || 0) + 1;
      return acc;
    }, {});

    const payload = lists.map((list) => ({
      id: list.id,
      name: list.name,
      is_default: list.is_default,
      film_count: counts[list.id] || 0,
    }));

    return res.json({ lists: payload });
  } catch (error) {
    return next(error);
  }
}

export async function createComiteList(req, res, next) {
  try {
    const userId = parseUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
    }

    const name = normalizeName(req.body?.name);
    if (!name) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'name required' });
    }

    const existing = await ComiteList.findOne({ where: { user_id: userId, name } });
    if (existing) {
      return res.status(409).json({ error: 'ALREADY_EXISTS', message: 'list already exists' });
    }

    const list = await ComiteList.create({
      user_id: userId,
      name,
      is_default: false,
    });

    return res.status(201).json({
      list: {
        id: list.id,
        name: list.name,
        is_default: list.is_default,
        film_count: 0,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function assignFilmToList(req, res, next) {
  try {
    const userId = parseUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
    }

    const listId = Number(req.params.listId);
    const filmId = Number(req.body?.film_id ?? req.params.filmId);

    if (!Number.isFinite(listId) || !Number.isFinite(filmId)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'list_id and film_id required' });
    }

    const list = await ComiteList.findOne({ where: { id: listId, user_id: userId } });
    if (!list) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'list not found' });
    }

    const film = await Film.findByPk(filmId);
    if (!film) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'film not found' });
    }

    if (isFinalStatus(film.selection_status)) {
      return res.status(400).json({
        error: 'INVALID_STATUS',
        message: 'film already selected or refused',
      });
    }

    const [item] = await ComiteListItem.findOrCreate({
      where: { comite_member_id: userId, film_id: filmId },
      defaults: { list_id: listId, comite_member_id: userId, film_id: filmId },
    });

    if (item.list_id !== listId) {
      await item.update({ list_id: listId });
    }

    await film.update({
      selection_status: 'TO_DISCUSS',
      updated_at: new Date(),
    });

    return res.status(200).json({
      item: {
        id: item.id,
        list_id: listId,
        film_id: filmId,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function removeFilmFromList(req, res, next) {
  try {
    const userId = parseUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
    }

    const listId = Number(req.params.listId);
    const filmId = Number(req.params.filmId);
    if (!Number.isFinite(listId) || !Number.isFinite(filmId)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'list_id and film_id required' });
    }

    const list = await ComiteList.findOne({ where: { id: listId, user_id: userId } });
    if (!list) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'list not found' });
    }

    const film = await Film.findByPk(filmId);
    if (!film) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'film not found' });
    }

    if (isFinalStatus(film.selection_status)) {
      return res.status(400).json({
        error: 'INVALID_STATUS',
        message: 'film already selected or refused',
      });
    }

    const defaultList = await getDefaultList(userId);

    const [item] = await ComiteListItem.findOrCreate({
      where: { comite_member_id: userId, film_id: filmId },
      defaults: { list_id: defaultList.id, comite_member_id: userId, film_id: filmId },
    });

    if (item.list_id !== defaultList.id) {
      await item.update({ list_id: defaultList.id });
    }

    await film.update({
      selection_status: 'TO_DISCUSS',
      updated_at: new Date(),
    });

    return res.status(200).json({
      item: {
        id: item.id,
        list_id: defaultList.id,
        film_id: filmId,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteComiteList(req, res, next) {
  try {
    const userId = parseUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
    }

    const listId = Number(req.params.listId);
    if (!Number.isFinite(listId)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'list_id required' });
    }

    const list = await ComiteList.findOne({ where: { id: listId, user_id: userId } });
    if (!list) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'list not found' });
    }

    if (list.is_default) {
      return res.status(400).json({
        error: 'DEFAULT_LIST',
        message: 'default list cannot be deleted',
      });
    }

    const defaultList = await getDefaultList(userId);

    await ComiteListItem.update(
      { list_id: defaultList.id, updated_at: new Date() },
      { where: { list_id: list.id } }
    );

    await list.destroy();

    return res.status(200).json({
      default_list_id: defaultList.id,
    });
  } catch (error) {
    return next(error);
  }
}
