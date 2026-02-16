/** @type {import('sequelize-cli').Migration} */
const migration = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('director_profils', 'avatar_url', {
      type: Sequelize.STRING,
      allowNull: true,
      after: 'bio',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('director_profils', 'avatar_url');
  },
};

export default migration;
