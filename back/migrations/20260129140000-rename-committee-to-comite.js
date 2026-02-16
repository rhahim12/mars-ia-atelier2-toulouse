/** @type {import('sequelize-cli').Migration} */
const migration = {
  async up(queryInterface) {
    const rawTables = await queryInterface.showAllTables();
    const tables = rawTables.map((item) => {
      if (typeof item === 'string') return item;
      const values = Object.values(item);
      return values.length ? values[0] : '';
    });

    const hasTable = (name) => tables.includes(name);

    if (hasTable('committee_lists') && !hasTable('comite_lists')) {
      await queryInterface.renameTable('committee_lists', 'comite_lists');
    }

    if (hasTable('committee_list_items') && !hasTable('comite_list_items')) {
      await queryInterface.renameTable('committee_list_items', 'comite_list_items');
    }

    if (hasTable('comite_list_items')) {
      const columns = await queryInterface.describeTable('comite_list_items');
      if (columns.committee_member_id && !columns.comite_member_id) {
        await queryInterface.renameColumn(
          'comite_list_items',
          'committee_member_id',
          'comite_member_id'
        );
      }
    }

    if (hasTable('film_assignments')) {
      const columns = await queryInterface.describeTable('film_assignments');
      if (columns.committee_member_id && !columns.comite_member_id) {
        await queryInterface.renameColumn(
          'film_assignments',
          'committee_member_id',
          'comite_member_id'
        );
      }
    }

    const removeConstraint = async (table, name) => {
      try {
        await queryInterface.removeConstraint(table, name);
      } catch {
        // ignore missing constraints
      }
    };

    const addUniqueConstraint = async (table, fields, name) => {
      try {
        await queryInterface.addConstraint(table, {
          fields,
          type: 'unique',
          name,
        });
      } catch {
        // ignore if already exists
      }
    };

    if (hasTable('comite_list_items')) {
      await removeConstraint('comite_list_items', 'uniq_committee_member_film');
      await addUniqueConstraint(
        'comite_list_items',
        ['comite_member_id', 'film_id'],
        'uniq_comite_member_film'
      );
    }

    if (hasTable('film_assignments')) {
      await removeConstraint('film_assignments', 'uniq_assignment_member_film');
      await addUniqueConstraint(
        'film_assignments',
        ['comite_member_id', 'film_id'],
        'uniq_assignment_member_film'
      );
    }
  },

  async down(queryInterface) {
    const rawTables = await queryInterface.showAllTables();
    const tables = rawTables.map((item) => {
      if (typeof item === 'string') return item;
      const values = Object.values(item);
      return values.length ? values[0] : '';
    });

    const hasTable = (name) => tables.includes(name);

    if (hasTable('comite_list_items')) {
      const columns = await queryInterface.describeTable('comite_list_items');
      if (columns.comite_member_id && !columns.committee_member_id) {
        await queryInterface.renameColumn(
          'comite_list_items',
          'comite_member_id',
          'committee_member_id'
        );
      }
    }

    if (hasTable('film_assignments')) {
      const columns = await queryInterface.describeTable('film_assignments');
      if (columns.comite_member_id && !columns.committee_member_id) {
        await queryInterface.renameColumn(
          'film_assignments',
          'comite_member_id',
          'committee_member_id'
        );
      }
    }

    const removeConstraint = async (table, name) => {
      try {
        await queryInterface.removeConstraint(table, name);
      } catch {
        // ignore missing constraints
      }
    };

    const addUniqueConstraint = async (table, fields, name) => {
      try {
        await queryInterface.addConstraint(table, {
          fields,
          type: 'unique',
          name,
        });
      } catch {
        // ignore if already exists
      }
    };

    if (hasTable('comite_list_items')) {
      await removeConstraint('comite_list_items', 'uniq_comite_member_film');
      await addUniqueConstraint(
        'comite_list_items',
        ['committee_member_id', 'film_id'],
        'uniq_committee_member_film'
      );
    }

    if (hasTable('film_assignments')) {
      await removeConstraint('film_assignments', 'uniq_assignment_member_film');
      await addUniqueConstraint(
        'film_assignments',
        ['committee_member_id', 'film_id'],
        'uniq_assignment_member_film'
      );
    }

    if (hasTable('comite_list_items') && !hasTable('committee_list_items')) {
      await queryInterface.renameTable('comite_list_items', 'committee_list_items');
    }

    if (hasTable('comite_lists') && !hasTable('committee_lists')) {
      await queryInterface.renameTable('comite_lists', 'committee_lists');
    }
  },
};

export default migration;
