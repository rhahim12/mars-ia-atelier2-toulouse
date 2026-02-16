/** @type {import('sequelize-cli').Migration} */
const migration = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('film_ratings', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      film_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      comite_member_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      score: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });

    await queryInterface.addIndex('film_ratings', ['film_id', 'comite_member_id'], {
      unique: true,
      name: 'film_ratings_film_member_unique',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('film_ratings');
  },
};

export default migration;
