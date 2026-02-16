/** @type {import('sequelize-cli').Migration} */
const migration = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('films');

    const addColumnIfMissing = async (name, definition) => {
      if (!table[name]) {
        await queryInterface.addColumn('films', name, definition);
      }
    };

    await addColumnIfMissing('title_en', { type: Sequelize.TEXT });
    await addColumnIfMissing('synopsis_en', { type: Sequelize.TEXT });
    await addColumnIfMissing('original_language', { type: Sequelize.STRING });
    await addColumnIfMissing('subtitles_source', { type: Sequelize.STRING });
    await addColumnIfMissing('subtitles_mediawen_ref', { type: Sequelize.STRING });
    await addColumnIfMissing('video_file_url', { type: Sequelize.STRING });
    await addColumnIfMissing('ai_classification', { type: Sequelize.STRING });
    await addColumnIfMissing('ai_stack', { type: Sequelize.TEXT });
    await addColumnIfMissing('ai_methodology', { type: Sequelize.TEXT });
    await addColumnIfMissing('director_first_name', { type: Sequelize.STRING });
    await addColumnIfMissing('director_last_name', { type: Sequelize.STRING });
    await addColumnIfMissing('director_email', { type: Sequelize.STRING });
    await addColumnIfMissing('director_phone', { type: Sequelize.STRING });
    await addColumnIfMissing('director_social_links', { type: Sequelize.TEXT });
  },

  async down(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('films');

    const removeColumnIfExists = async (name) => {
      if (table[name]) {
        await queryInterface.removeColumn('films', name);
      }
    };

    await removeColumnIfExists('director_social_links');
    await removeColumnIfExists('director_phone');
    await removeColumnIfExists('director_email');
    await removeColumnIfExists('director_last_name');
    await removeColumnIfExists('director_first_name');
    await removeColumnIfExists('ai_methodology');
    await removeColumnIfExists('ai_stack');
    await removeColumnIfExists('ai_classification');
    await removeColumnIfExists('video_file_url');
    await removeColumnIfExists('subtitles_mediawen_ref');
    await removeColumnIfExists('subtitles_source');
    await removeColumnIfExists('original_language');
    await removeColumnIfExists('synopsis_en');
    await removeColumnIfExists('title_en');
  },
};

export default migration;
