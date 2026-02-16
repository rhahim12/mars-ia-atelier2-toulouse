import { Op } from 'sequelize';
import db from '../models/index.js';

const { Film, FilmAssignment, User } = db;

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

const toIdArray = (value) => {
  if (value == null) return [];
  if (Array.isArray(value)) return value;
  return [value];
};

const toUniqueIntArray = (value) => {
  const ids = toIdArray(value)
    .map((item) => Number(item))
    .filter((item) => Number.isFinite(item));
  return [...new Set(ids)];
};

const shuffle = (items) => {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const fetchComiteMembers = async (memberIds) => {
  const where = { role: { [Op.in]: ['comite', 'jury'] } };
  if (memberIds?.length) {
    where.id = { [Op.in]: memberIds };
  }
  return User.findAll({
    where,
    attributes: ['id', 'email', 'role'],
  });
};

const fetchFilms = async (filmIds) => {
  const where = filmIds?.length ? { id: { [Op.in]: filmIds } } : undefined;
  return Film.findAll({
    where,
    attributes: ['id', 'selection_status'],
  });
};

const getEligibility = (films, requestedIds) => {
  const foundIds = new Set(films.map((film) => film.id));
  const notFound = requestedIds?.length
    ? requestedIds.filter((id) => !foundIds.has(id))
    : [];

  const invalidStatus = films.filter((film) => isFinalStatus(film.selection_status)).map((film) => film.id);
  const eligible = films.filter((film) => !isFinalStatus(film.selection_status)).map((film) => film.id);

  return { eligible, invalidStatus, notFound };
};

const loadExistingAssignments = async (filmIds, memberId) => {
  if (!filmIds.length) return [];
  const where = { film_id: { [Op.in]: filmIds } };
  if (memberId != null) {
    where.comite_member_id = memberId;
  }
  return FilmAssignment.findAll({
    where,
    attributes: ['film_id', 'comite_member_id'],
  });
};

export async function assignFilmsManual(req, res, next) {
  try {
    const comiteMemberId = Number(req.body?.comite_member_id);
    if (!Number.isFinite(comiteMemberId)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'comite_member_id required' });
    }

    const allowMultiple = Boolean(req.body?.allow_multiple);
    const filmIds = toUniqueIntArray(req.body?.film_ids ?? req.body?.film_id);
    if (!filmIds.length) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'film_ids required' });
    }

    const member = await User.findOne({
      where: { id: comiteMemberId, role: { [Op.in]: ['comite', 'jury'] } },
    });
    if (!member) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'comite member not found' });
    }

    const films = await fetchFilms(filmIds);
    const { eligible, invalidStatus, notFound } = getEligibility(films, filmIds);

    let assignable = [...eligible];
    let alreadyAssigned = [];

    if (assignable.length) {
      if (allowMultiple) {
        const existing = await loadExistingAssignments(assignable, comiteMemberId);
        const existingIds = new Set(existing.map((item) => item.film_id));
        alreadyAssigned = [...existingIds];
        assignable = assignable.filter((id) => !existingIds.has(id));
      } else {
        const existing = await loadExistingAssignments(assignable);
        const existingIds = new Set(existing.map((item) => item.film_id));
        alreadyAssigned = [...existingIds];
        assignable = assignable.filter((id) => !existingIds.has(id));
      }
    }

    const assignments = assignable.map((filmId) => ({
      film_id: filmId,
      comite_member_id: comiteMemberId,
    }));

    if (assignments.length) {
      await FilmAssignment.bulkCreate(assignments, { ignoreDuplicates: true });
    }

    return res.json({
      assigned: assignments.map((item) => item.film_id),
      skipped: {
        already_assigned: alreadyAssigned,
        invalid_status: invalidStatus,
        not_found: notFound,
      },
      total: {
        requested: filmIds.length,
        created: assignments.length,
        skipped: alreadyAssigned.length + invalidStatus.length + notFound.length,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function assignFilmsAuto(req, res, next) {
  try {
    const allowMultiple = Boolean(req.body?.allow_multiple);
    const shuffleInput = req.body?.shuffle;
    const shouldShuffle = shuffleInput === undefined ? true : Boolean(shuffleInput);

    const comiteMemberIds = toUniqueIntArray(req.body?.comite_member_ids);
    const filmIds = toUniqueIntArray(req.body?.film_ids);

    const members = await fetchComiteMembers(comiteMemberIds);
    if (!members.length) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'no comite members found' });
    }

    const films = await fetchFilms(filmIds);
    const { eligible, invalidStatus, notFound } = getEligibility(films, filmIds);

    let assignable = [...eligible];
    let alreadyAssigned = [];

    if (assignable.length) {
      if (!allowMultiple) {
        const existing = await loadExistingAssignments(assignable);
        const existingIds = new Set(existing.map((item) => item.film_id));
        alreadyAssigned = [...existingIds];
        assignable = assignable.filter((id) => !existingIds.has(id));
      }
    }

    if (!assignable.length) {
      return res.status(400).json({
        error: 'NO_ASSIGNABLE_FILMS',
        message: 'no films available for assignment',
        skipped: { already_assigned: alreadyAssigned, invalid_status: invalidStatus, not_found: notFound },
      });
    }

    const memberPool = shouldShuffle ? shuffle(members) : members;
    const filmPool = shouldShuffle ? shuffle(assignable) : assignable;

    const assignments = [];
    const memberCount = memberPool.length;
    const filmCount = filmPool.length;

    if (filmCount >= memberCount) {
      // First pass: give at least one film to each member.
      for (let i = 0; i < memberCount; i += 1) {
        assignments.push({
          film_id: filmPool[i],
          comite_member_id: memberPool[i].id,
        });
      }
      // Remaining films distributed round-robin.
      for (let i = memberCount; i < filmCount; i += 1) {
        assignments.push({
          film_id: filmPool[i],
          comite_member_id: memberPool[i % memberCount].id,
        });
      }
    } else {
      // Fewer films than members: assign one per film.
      for (let i = 0; i < filmCount; i += 1) {
        assignments.push({
          film_id: filmPool[i],
          comite_member_id: memberPool[i].id,
        });
      }
    }

    if (assignments.length) {
      await FilmAssignment.bulkCreate(assignments, { ignoreDuplicates: true });
    }

    const distribution = assignments.reduce((acc, item) => {
      acc[item.comite_member_id] = (acc[item.comite_member_id] || 0) + 1;
      return acc;
    }, {});

    return res.json({
      assigned: assignments,
      distribution,
      skipped: {
        already_assigned: alreadyAssigned,
        invalid_status: invalidStatus,
        not_found: notFound,
      },
      total: {
        candidates: filmIds.length ? filmIds.length : films.length,
        created: assignments.length,
        skipped: alreadyAssigned.length + invalidStatus.length + notFound.length,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function listAssignments(req, res, next) {
  try {
    const memberId = Number(req.query?.comite_member_id);
    const filmId = Number(req.query?.film_id);
    const where = {};

    if (Number.isFinite(memberId)) {
      where.comite_member_id = memberId;
    }
    if (Number.isFinite(filmId)) {
      where.film_id = filmId;
    }

    const assignments = await FilmAssignment.findAll({
      where,
      attributes: ['film_id', 'comite_member_id'],
      order: [['created_at', 'DESC']],
    });

    return res.json({ assignments });
  } catch (error) {
    return next(error);
  }
}

export async function resetAssignments(req, res, next) {
  try {
    const memberId = Number(req.body?.comite_member_id ?? req.query?.comite_member_id);
    const filmId = Number(req.body?.film_id ?? req.query?.film_id);
    const where = {};

    if (Number.isFinite(memberId)) {
      where.comite_member_id = memberId;
    }
    if (Number.isFinite(filmId)) {
      where.film_id = filmId;
    }

    const deleted = await FilmAssignment.destroy({ where });
    return res.json({ deleted });
  } catch (error) {
    return next(error);
  }
}
