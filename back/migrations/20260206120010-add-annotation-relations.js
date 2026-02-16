/** @type {import('sequelize-cli').Migration} */
const migration = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('annotations', 'film_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    await queryInterface.addColumn('annotations', 'comite_member_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    await queryInterface.addIndex('annotations', ['film_id', 'comite_member_id'], {
      name: 'annotations_film_member_idx',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('annotations', 'annotations_film_member_idx');
    await queryInterface.removeColumn('annotations', 'comite_member_id');
    await queryInterface.removeColumn('annotations', 'film_id');
  },
};

export default migration;
