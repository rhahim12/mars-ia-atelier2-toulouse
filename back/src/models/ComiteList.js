import { DataTypes } from 'sequelize';

const createComiteList = (sequelize) => {
  const ComiteList = sequelize.define(
    'ComiteList',
    {
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      is_default: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      tableName: 'comite_lists',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return ComiteList;
};

export default createComiteList;
