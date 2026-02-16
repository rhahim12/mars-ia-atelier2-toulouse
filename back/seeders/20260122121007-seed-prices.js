/** @type {import('sequelize-cli').Seeder} */
const seeder = {
  async up(queryInterface, Sequelize) {
    const now = new Date();
    await queryInterface.bulkInsert(
      'prices',
      [
        {
          id: 1,
          film_id: 1,
          partner_id: 1,
          price: 'normal',
          created_at: now,
          updated_at: now,
        },
      ],
      { ignoreDuplicates: true }
    );
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('prices', null, {});
  },
};

export default seeder;
