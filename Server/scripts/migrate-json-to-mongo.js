const path = require('path');

const { loadEnvFile } = require('../src/config/env');

loadEnvFile(path.join(__dirname, '..', '.env'));

const { connectMongoDB, disconnectMongoDB } = require('../src/config/mongodb');
const { seedMongoDatabase } = require('../src/database/seedMongo');

const run = async () => {
  const force = process.argv.includes('--force');

  await connectMongoDB();
  await seedMongoDatabase({ force });

  console.log(
    force
      ? '[DB] Da import lai toan bo JSON vao MongoDB.'
      : '[DB] Da seed cac collection MongoDB con trong tu JSON.'
  );
};

run()
  .catch((error) => {
    console.error('[DB] Migration failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectMongoDB();
  });
