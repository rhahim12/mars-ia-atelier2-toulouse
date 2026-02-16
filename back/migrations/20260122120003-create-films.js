/** @type {import('sequelize-cli').Migration} */
const migration = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('films', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      title: {
        type: Sequelize.TEXT,
      },
      synopsis: {
        type: Sequelize.TEXT,
      },
      year: {
        type: Sequelize.BIGINT,
      },
      duration_seconds: {
        type: Sequelize.BIGINT,
      },
      country: {
        type: Sequelize.STRING,
      },
      language: {
        type: Sequelize.STRING,
      },
      music_credits: {
        type: Sequelize.TEXT,
      },
      rights_confirmed: {
        type: Sequelize.BOOLEAN,
      },
      promo_consent: {
        type: Sequelize.BOOLEAN,
      },
      rules_acceptation: {
        type: Sequelize.BOOLEAN,
      },
      rules_accepted_at: {
        type: Sequelize.TIME,
      },
      poster_url: {
        type: Sequelize.STRING,
      },
      poster_thumb_url: {
        type: Sequelize.STRING,
      },
      subtitles: {
        type: Sequelize.STRING,
      },
      video_url: {
        type: Sequelize.STRING,
      },
      yt_status: {
        type: Sequelize.STRING,
      },
      yt_reason_message: {
        type: Sequelize.TEXT,
      },
      selection_status: {
        type: Sequelize.STRING,
      },
      view_count: {
        type: Sequelize.BIGINT,
      },
      created_at: {
        type: Sequelize.TIME,
      },
      updated_at: {
        type: Sequelize.TIME,
      },
      ai_tool_domain: {
        type: Sequelize.STRING,
      },
      ai_tool_name: {
        type: Sequelize.STRING,
      },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('films');
  },
};

export default migration;
