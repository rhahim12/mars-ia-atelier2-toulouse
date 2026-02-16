import { SelectionPeriod } from '../models/index.js';
import { notifyOfficialSelections } from '../services/notificationService.js';

/**
 * Crée une nouvelle période de sélection
 * @route POST /admin/selection-period
 * @param {object} req - Requête Express
 * @param {object} res - Réponse Express
 */
export async function create(req, res) {
  try {
    const { startDate, endDate } = req.body;
    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'startDate et endDate sont requis.' });
    }
    const period = await SelectionPeriod.create({ startDate, endDate, isLocked: false });
    res.status(201).json(period);
  } catch (error) {
    console.error('Erreur création période de sélection:', error);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
}

/**
 * Modifie une période de sélection (dates ou verrouillage)
 * @route PATCH /admin/selection-period/:id
 * @param {object} req - Requête Express
 * @param {object} res - Réponse Express
 */
export async function update(req, res) {
  try {
    const { id } = req.params;
    const { startDate, endDate, isLocked } = req.body;
    const period = await SelectionPeriod.findByPk(id);
    if (!period) {
      return res.status(404).json({ message: 'Période non trouvée.' });
    }
    if (startDate) period.startDate = startDate;
    if (endDate) period.endDate = endDate;
    if (typeof isLocked === 'boolean') period.isLocked = isLocked;
    await period.save();
    res.json(period);
  } catch (error) {
    console.error('Erreur modification période de sélection:', error);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
}

/**
 * Récupère la période de sélection la plus récente (active)
 * @route GET /admin/selection-period
 * @param {object} req - Requête Express
 * @param {object} res - Réponse Express
 */
export async function getCurrent(req, res) {
  try {
    const periods = await SelectionPeriod.findAll({
      limit: 1,
      order: [['endDate', 'DESC']],
    });
    const period = periods[0];
    if (!period) {
      return res.status(404).json({ message: 'Aucune période trouvée.' });
    }
    res.json(period);
  } catch (error) {
    console.error('Erreur récupération période de sélection:', error);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
}

/**
 * Verrouille la période de sélection (désactive les soumissions)
 * @route PATCH /admin/selection-period/:id/lock
 * @param {object} req - Requête Express
 * @param {object} res - Réponse Express
 */
export async function lock(req, res) {
  try {
    const { id } = req.params;
    const period = await SelectionPeriod.findByPk(id);
    if (!period) {
      return res.status(404).json({ message: 'Période non trouvée.' });
    }
    period.isLocked = true;
    await period.save();
    try {
      await notifyOfficialSelections();
    } catch (notifyError) {
      console.error('Erreur notification selections officielles:', notifyError);
    }
    res.json({ message: 'Période verrouillée avec succès.', period });
  } catch (error) {
    console.error('Erreur verrouillage période:', error);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
}

/**
 * Déverrouille la période de sélection (réactive les soumissions)
 * @route PATCH /admin/selection-period/:id/unlock
 * @param {object} req - Requête Express
 * @param {object} res - Réponse Express
 */
export async function unlock(req, res) {
  try {
    const { id } = req.params;
    const period = await SelectionPeriod.findByPk(id);
    if (!period) {
      return res.status(404).json({ message: 'Période non trouvée.' });
    }
    period.isLocked = false;
    await period.save();
    res.json({ message: 'Période déverrouillée avec succès.', period });
  } catch (error) {
    console.error('Erreur déverrouillage période:', error);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
}
