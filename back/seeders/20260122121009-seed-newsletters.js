/** @type {import('sequelize-cli').Seeder} */
const seeder = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert(
      'Newsletters',
      [
        {
          id: 1,
          email: 'news@example.com',
          language_pref: 'fr',
          consent_at: new Date(),
        },
      ],
      { ignoreDuplicates: true }
    );
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Newsletters', null, {});
  },
};

export default seeder;
