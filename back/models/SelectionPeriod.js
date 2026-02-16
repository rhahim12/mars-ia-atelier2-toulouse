import { DataTypes } from "sequelize";

/**
 * Crée le modèle SelectionPeriod pour gérer la période de sélection officielle.
 * @param {import('sequelize').Sequelize} sequelize - Instance Sequelize connectée à la BDD
 * @returns {import('sequelize').Model} Modèle SelectionPeriod
 */
const createSelectionPeriod = (sequelize) => {
    const SelectionPeriod = sequelize.define('SelectionPeriod', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        startDate: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        endDate: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        isLocked: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            allowNull: false,
            comment: 'Verrouillage manuel par l\'administrateur',
        }
    }, {
        tableName: 'selection_periods',
        timestamps: true,
    });

    return SelectionPeriod;
};

export default createSelectionPeriod;