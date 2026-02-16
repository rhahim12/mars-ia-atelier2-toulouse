import { SelectionPeriod } from '../models/index.js';

/**
 * Middleware pour vérifier si la période de sélection est active.
 * @param {object} req - L'objet de requête Express.
 * @param {object} res - L'objet de réponse Express.
 * @param {function} next - La fonction middleware suivante.
 * @return {void} Elle ne retourne rien, mais appelle next() ou envoie une réponse d'erreur.
 */
export default async function checkSelectionPeriod(req, res, next) {
  try {
    // Récupérer la période de sélection la plus récente avec les dates de début et de fin
    const periods = await SelectionPeriod.findAll({
      limit: 1,
      order: [['endDate', 'DESC']],
    });
    // je vérifie si la période est définie et active
    const period = periods[0];
    if (!period) {
      return res.status(403).json({ message: 'Aucune période de sélection définie.' });
    }
    // je vérifie si la période est verrouillée ou expirée
    const now = new Date();
    if (period.isLocked || now < period.startDate || now > period.endDate) {
      return res.status(403).json({ message: 'La période de sélection est terminée ou verrouillée.' });
    }
    // Si tout est bon, passer au middleware suivant
    next();
  } catch (error) {
    console.error('Erreur middleware checkSelectionPeriod:', error);
    res.status(500).json({ message: 'Erreur serveur lors de la vérification de la période de sélection.' });
  }
};
