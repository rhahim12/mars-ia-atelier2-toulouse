import { DataTypes } from 'sequelize';

const createFilmAssignment = (sequelize) => {
  const FilmAssignment = sequelize.define(
    'FilmAssignment',
    {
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
      tableName: 'film_assignments',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return FilmAssignment;
};

export default createFilmAssignment;
