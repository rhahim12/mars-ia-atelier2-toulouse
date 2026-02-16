/** @type {import('sequelize-cli').Seeder} */
const seeder = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert(
      'Logos',
      [
        {
          id: 1,
          logo_url: 'https://example.com/logo.png',
        },
      ],
      { ignoreDuplicates: true }
    );
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Logos', null, {});
  },
};

export default seeder;
