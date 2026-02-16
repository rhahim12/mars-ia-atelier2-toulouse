/** @type {import('sequelize-cli').Migration} */
const migration = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('films');

    if (!table.user_id) {
      await queryInterface.addColumn('films', 'user_id', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'Users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      });
    }

    if (!table.director_id) {
      await queryInterface.addColumn('films', 'director_id', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'director_profils',
          key: 'user_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      });
    }
  },

  async down(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('films');
    if (table.user_id) {
      await queryInterface.removeColumn('films', 'user_id');
    }
    if (table.director_id) {
      await queryInterface.removeColumn('films', 'director_id');
    }
  }
};

export default migration;
