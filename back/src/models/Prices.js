import { DataTypes } from 'sequelize';

const createPrices = (sequelize) => {
  const Prices = sequelize.define(
    'Prices',
    {
      film_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      partner_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      price: {
        type: DataTypes.ENUM('low', 'normal', 'premium'),
        allowNull: false,
      },
    },
    {
      tableName: 'prices',
      timestamps: true,
      underscored: true,
    }
  );

  return Prices;
};

export default createPrices;
