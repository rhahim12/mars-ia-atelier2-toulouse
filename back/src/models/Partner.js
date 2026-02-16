import { DataTypes } from 'sequelize';

const createPartner = (sequelize) => {
  const Partner = sequelize.define(
    'Partner',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      logo_url: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      website_url: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      prices_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
    },
    {
      tableName: 'partners',
      timestamps: true,
      underscored: true,
    }
  );

  return Partner;
};

export default createPartner;
