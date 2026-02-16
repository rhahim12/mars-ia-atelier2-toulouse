import { DataTypes } from 'sequelize';

/**
 * 
 * @param {Sequelize} Sequelize 
 * @returns {Model} SelectionPeriod model   
 */

const createSelectionPeriod = (sequelize) => {
  const SelectionPeriod = sequelize.define(
    'SelectionPeriod',
    {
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
        allowNull: false,
      },
    },
    {
      tableName: 'selection_periods',
      timestamps: true,
      underscored: false,
    }
  );

  return SelectionPeriod;
};

export default createSelectionPeriod;
