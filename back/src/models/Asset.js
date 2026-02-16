import { DataTypes } from 'sequelize';

const createLogo = (sequelize) => {
  const Logo = sequelize.define(
    'Logo',
    {
      logo_url: {
        type: DataTypes.TEXT,
        allowNull: false,
        unique: true,
      },
    },
    {
      timestamps: false,
    }
  );

  return Logo;
};

export default createLogo;
