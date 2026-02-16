import { DataTypes } from 'sequelize';

const createFilm = (sequelize) => {
  const Film = sequelize.define(
    'Film',
    {
      title: {
        type: DataTypes.TEXT,
      },
      title_en: {
        type: DataTypes.TEXT,
      },
      synopsis: {
        type: DataTypes.TEXT,
      },
      synopsis_en: {
        type: DataTypes.TEXT,
      },
      year: {
        type: DataTypes.BIGINT,
      },
      duration_seconds: {
        type: DataTypes.BIGINT,
      },
      country: {
        type: DataTypes.STRING,
      },
      language: {
        type: DataTypes.STRING,
      },
      original_language: {
        type: DataTypes.STRING,
      },
      music_credits: {
        type: DataTypes.TEXT,
      },
      rights_confirmed: {
        type: DataTypes.BOOLEAN,
      },
      promo_consent: {
        type: DataTypes.BOOLEAN,
      },
      rules_acceptation: {
        type: DataTypes.BOOLEAN,
      },
      rules_accepted_at: {
        type: DataTypes.TIME,
      },
      poster_url: {
        type: DataTypes.STRING,
      },
      poster_thumb_url: {
        type: DataTypes.STRING,
      },
      subtitles: {
        type: DataTypes.STRING,
      },
      subtitles_source: {
        type: DataTypes.STRING,
      },
      subtitles_mediawen_ref: {
        type: DataTypes.STRING,
      },
      video_url: {
        type: DataTypes.STRING,
      },
      video_file_url: {
        type: DataTypes.STRING,
      },
      yt_status: {
        type: DataTypes.STRING,
      },
      yt_reason_message: {
        type: DataTypes.TEXT,
      },
      selection_status: {
        type: DataTypes.STRING,
      },
      view_count: {
        type: DataTypes.BIGINT,
      },

      ai_tool_domain: {
        type: DataTypes.STRING,
      },
      ai_tool_name: {
        type: DataTypes.STRING,
      },
      ai_classification: {
        type: DataTypes.STRING,
      },
      ai_stack: {
        type: DataTypes.TEXT,
      },
      ai_methodology: {
        type: DataTypes.TEXT,
      },
      director_first_name: {
        type: DataTypes.STRING,
      },
      director_last_name: {
        type: DataTypes.STRING,
      },
      director_email: {
        type: DataTypes.STRING,
      },
      director_phone: {
        type: DataTypes.STRING,
      },
      director_social_links: {
        type: DataTypes.TEXT,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'Users',
          key: 'id'
        }
      },
      director_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'director_profils',
          key: 'user_id'
        }
      },
    },
    {
      tableName: 'films',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      paranoid: true,
      deletedAt: 'deleted_at',
    }
  );

  return Film;
};

export default createFilm;
