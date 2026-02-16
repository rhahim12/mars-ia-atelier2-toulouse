import { Op } from 'sequelize';
import { sequelize, Film, ComiteListItem, ComiteList } from '../models/index.js';

const NOT_SEEN_STATUSES = new Set([
  'pending',
  'submitted',
  'not seen',
  'not_seen',
  'non visionnee',
  'non visionne',
]);
const TO_DISCUSS_STATUSES = new Set(['to discuss', 'to_discuss', 'a discuter', 'discussion']);
const SELECTED_STATUSES = new Set(['selected', 'selectionne', 'selectionnee']);
const REFUSED_STATUSES = new Set(['rejected', 'refused', 'refuse', 'refusee']);

const getAssignmentModel = () => {
  if (!sequelize?.models) return null;
  return (
    sequelize.models.FilmAssignment ||
    sequelize.models.filmAssignment ||
    sequelize.models.film_assignment ||
    null
  );
};

const normalizeStatus = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

const getFilmStatus = (film) => film?.selection_status ?? film?.status ?? null;

const getGroupForFilm = (film, listMap) => {
  const status = normalizeStatus(getFilmStatus(film));
  if (SELECTED_STATUSES.has(status)) return 'selected';
  if (REFUSED_STATUSES.has(status)) return 'refused';
  if (TO_DISCUSS_STATUSES.has(status)) return 'toDiscuss';
  if (listMap?.has?.(film.id)) return 'toDiscuss';
  if (NOT_SEEN_STATUSES.has(status) || !status) return 'notSeen';
  return 'notSeen';
};

export async function getComiteDashboard(userId) {
  const FilmAssignment = getAssignmentModel();
  let filmIds = [];

  if (FilmAssignment && userId != null) {
    const assignedIds = await FilmAssignment.findAll({
      where: { comite_member_id: userId },
      attributes: ['film_id'],
    });

    filmIds = assignedIds.map((item) => item.film_id).filter(Boolean);
    if (!filmIds.length) {
      return { counts: { notSeen: 0, toDiscuss: 0, selected: 0, refused: 0 }, films: [] };
    }
  }

  const where = filmIds.length ? { id: { [Op.in]: filmIds } } : undefined;
  const films = await Film.findAll({ where });

  let listItems = [];
  if (ComiteListItem && userId != null) {
    listItems = await ComiteListItem.findAll({
      where: { comite_member_id: userId },
      include: ComiteList
        ? [
            {
              model: ComiteList,
              as: 'list',
              attributes: ['id', 'name', 'is_default'],
            },
          ]
        : [],
    });
  }

  const listMap = new Map();
  listItems.forEach((item) => {
    if (!item?.film_id) return;
    listMap.set(item.film_id, {
      id: item.list_id,
      name: item?.list?.name ?? null,
      is_default: item?.list?.is_default ?? false,
    });
  });

  const enrichedFilms = films.map((film) => {
    const json = typeof film?.toJSON === 'function' ? film.toJSON() : { ...film };
    const list = listMap.get(film.id);
    if (list) {
      json.tri_list_id = list.id;
      json.tri_list_name = list.name;
      json.tri_list_is_default = list.is_default;
    } else {
      json.tri_list_id = null;
      json.tri_list_name = null;
      json.tri_list_is_default = false;
    }
    return json;
  });

  const groups = enrichedFilms.reduce(
    (acc, film) => {
      const group = getGroupForFilm(film, listMap);
      acc[group].push(film);
      return acc;
    },
    { notSeen: [], toDiscuss: [], selected: [], refused: [] }
  );

  const counts = {
    notSeen: groups.notSeen.length,
    toDiscuss: groups.toDiscuss.length,
    selected: groups.selected.length,
    refused: groups.refused.length,
  };

  return { counts, films: enrichedFilms };
}
