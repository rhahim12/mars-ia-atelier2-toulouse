/** @type {import('sequelize-cli').Seeder} */
const seeder = {
  async up(queryInterface, Sequelize) {
    if (process.env.SEED_DEMO_FILMS !== 'true') {
      return;
    }
    const now = new Date();
    await queryInterface.bulkInsert(
      'films',
      [
        {
          id: 1,
          title: 'Demo Film',
          synopsis: 'A short synopsis.',
          year: 2024,
          duration_seconds: 600,
          country: 'FR',
          language: 'fr',
          music_credits: 'Composer Name',
          rights_confirmed: true,
          promo_consent: true,
          rules_acceptation: true,
          rules_accepted_at: now,
          poster_url: 'https://example.com/poster.jpg',
          poster_thumb_url: 'https://example.com/poster_thumb.jpg',
          subtitles: 'en',
          video_url: 'https://example.com/video.mp4',
          yt_status: 'pending',
          yt_reason_message: null,
          selection_status: 'submitted',
          view_count: 0,
          created_at: now,
          updated_at: now,
          ai_tool_domain: 'video',
          ai_tool_name: 'ToolName',
        },
      ],
      { ignoreDuplicates: true }
    );
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('films', null, {});
  },
};

export default seeder;
