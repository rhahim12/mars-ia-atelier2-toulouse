import { DataTypes } from 'sequelize';

const createJuryProfile = (sequelize) => {
  const JuryProfile = sequelize.define(
    'JuryProfile',
    {
      user_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        references: {
          model: 'Users',
          key: 'id',
        },
      },
      first_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      last_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      job: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      pdp_url: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      bio: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
    },
    {
      timestamps: false,
    }
  );

  return JuryProfile;
};

export default createJuryProfile;
