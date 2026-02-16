import { DataTypes } from 'sequelize';

const createFilmRating = (sequelize) => {
  const FilmRating = sequelize.define(
    'FilmRating',
    {
      film_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      comite_member_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      score: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: 'film_ratings',
      timestamps: true,
      underscored: true,
      paranoid: true,
      deletedAt: 'deleted_at',
    }
  );

  return FilmRating;
};

export default createFilmRating;
