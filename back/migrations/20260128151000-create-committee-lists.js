/** @type {import('sequelize-cli').Migration} */
const migration = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('comite_lists', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      user_id: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: {
          model: 'Users',
          key: 'id',
        },
      },
      name: {
        allowNull: false,
        type: Sequelize.STRING,
      },
      is_default: {
        allowNull: false,
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
    });

    await queryInterface.createTable('comite_list_items', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      list_id: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: {
          model: 'comite_lists',
          key: 'id',
        },
      },
      film_id: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: {
          model: 'films',
          key: 'id',
        },
      },
      comite_member_id: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: {
          model: 'Users',
          key: 'id',
        },
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
    });

    await queryInterface.addConstraint('comite_list_items', {
      fields: ['comite_member_id', 'film_id'],
      type: 'unique',
      name: 'uniq_comite_member_film',
    });

    await queryInterface.createTable('film_assignments', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      film_id: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: {
          model: 'films',
          key: 'id',
        },
      },
      comite_member_id: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: {
          model: 'Users',
          key: 'id',
        },
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
    });

    await queryInterface.addConstraint('film_assignments', {
      fields: ['comite_member_id', 'film_id'],
      type: 'unique',
      name: 'uniq_assignment_member_film',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('film_assignments');
    await queryInterface.dropTable('comite_list_items');
    await queryInterface.dropTable('comite_lists');
  },
};

export default migration;
