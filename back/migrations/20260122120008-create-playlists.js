/** @type {import('sequelize-cli').Migration} */
const migration = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Playlists', {
      film_id: {
        allowNull: false,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      good_music: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
      },
      good_scenario: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
      },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Playlists');
  },
};

export default migration;
