require('dotenv').config();
const { connectDB } = require('./config/db');
const { seedInitialData } = require('./utils/seedHelper');

const runStandaloneSeed = async () => {
  try {
    await connectDB();
    await seedInitialData();
    console.log('[Seed] Database populated successfully with authentic developer data.');
    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]', error);
    process.exit(1);
  }
};

runStandaloneSeed();
