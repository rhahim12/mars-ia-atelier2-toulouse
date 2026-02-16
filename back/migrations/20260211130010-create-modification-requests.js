/** @type {import('sequelize-cli').Migration} */
const migration = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('modification_requests', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      entity_type: {
        type: Sequelize.ENUM('FILM'),
        allowNull: false,
      },
      entity_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      requester_user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM('PENDING', 'APPROVED', 'REJECTED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      requested_payload: {
        type: Sequelize.TEXT('long'),
        allowNull: false,
      },
      rejection_reason: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      reviewed_by_user_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      reviewed_at: {
        type: Sequelize.DATE,
        allowNull: true,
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

    await queryInterface.addIndex('modification_requests', ['status', 'created_at'], {
      name: 'modification_requests_status_created_at_idx',
    });

    await queryInterface.addIndex('modification_requests', ['entity_type', 'entity_id'], {
      name: 'modification_requests_entity_idx',
    });

    await queryInterface.addIndex('modification_requests', ['requester_user_id', 'status'], {
      name: 'modification_requests_requester_status_idx',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('modification_requests');
  },
};

export default migration;
