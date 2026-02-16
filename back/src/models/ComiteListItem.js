import { DataTypes } from 'sequelize';

const createComiteListItem = (sequelize) => {
  const ComiteListItem = sequelize.define(
    'ComiteListItem',
    {
      list_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      film_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      comite_member_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: 'comite_list_items',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return ComiteListItem;
};

export default createComiteListItem;
