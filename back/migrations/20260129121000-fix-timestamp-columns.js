/** @type {import('sequelize-cli').Migration} */
const migration = {
  async up(queryInterface, Sequelize) {
    const changeToDate = async (tableName, columnName) => {
      const columns = await queryInterface.describeTable(tableName);
      const column = columns[columnName];
      if (!column) {
        return;
      }
      const definition = { type: Sequelize.DATE };
      if (column.allowNull !== undefined) {
        definition.allowNull = column.allowNull;
      }
      if (column.defaultValue !== undefined) {
        definition.defaultValue = column.defaultValue;
      }
      await queryInterface.changeColumn(tableName, columnName, definition);
    };

    await changeToDate('annotations', 'created_at');
    await changeToDate('annotations', 'updated_at');
    await changeToDate('films', 'created_at');
    await changeToDate('films', 'updated_at');
  },

  async down(queryInterface, Sequelize) {
    const changeToTime = async (tableName, columnName) => {
      const columns = await queryInterface.describeTable(tableName);
      const column = columns[columnName];
      if (!column) {
        return;
      }
      const definition = { type: Sequelize.TIME };
      if (column.allowNull !== undefined) {
        definition.allowNull = column.allowNull;
      }
      if (column.defaultValue !== undefined) {
        definition.defaultValue = column.defaultValue;
      }
      await queryInterface.changeColumn(tableName, columnName, definition);
    };

    await changeToTime('annotations', 'created_at');
    await changeToTime('annotations', 'updated_at');
    await changeToTime('films', 'created_at');
    await changeToTime('films', 'updated_at');
  },
};

export default migration;
