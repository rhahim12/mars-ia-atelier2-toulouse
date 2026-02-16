/** @type {import('sequelize-cli').Seeder} */
const seeder = {
  async up(queryInterface, Sequelize) {
    const now = new Date();
    await queryInterface.bulkInsert(
      'notifications',
      [
        {
          id: 1,
          user_id: 1,
          type: 'INFO',
          title: 'Welcome',
          content: 'Welcome to the platform.',
          read_at: null,
          created_at: now,
        },
      ],
      { ignoreDuplicates: true }
    );
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('notifications', null, {});
  },
};

export default seeder;
