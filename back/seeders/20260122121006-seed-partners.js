/** @type {import('sequelize-cli').Seeder} */
const seeder = {
  async up(queryInterface, Sequelize) {
    const now = new Date();
    await queryInterface.bulkInsert(
      'partners',
      [
        {
          id: 1,
          name: 'Partner One',
          logo_url: 'https://example.com/logo.png',
          website_url: 'https://example.com',
          prices_id: null,
          created_at: now,
          updated_at: now,
        },
      ],
      { ignoreDuplicates: true }
    );
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('partners', null, {});
  },
};

export default seeder;
