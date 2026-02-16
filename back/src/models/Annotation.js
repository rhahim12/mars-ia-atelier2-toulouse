import { DataTypes } from 'sequelize';

const createAnnotation = (sequelize) => {
  const Annotation = sequelize.define(
    'Annotation',
    {
      film_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      comite_member_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      content: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: 'annotations',
      timestamps: true,
      underscored: true,
    }
  );

  return Annotation;
};

export default createAnnotation;
