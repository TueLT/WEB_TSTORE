const path = require('path');

const { loadEnvFile } = require('./src/config/env');

loadEnvFile(path.join(__dirname, '.env'));

const app = require('./src/app');
const { connectMongoDB } = require('./src/config/mongodb');
const { seedMongoDatabase } = require('./src/database/seedMongo');

const PORT = Number(process.env.PORT || 5000);

const startServer = async () => {
  await connectMongoDB();
  await seedMongoDatabase();

  app.listen(PORT, () => {
    console.log('=========================================');
    console.log(`Server: http://localhost:${PORT}`);
    console.log(`Tat ca SP: http://localhost:${PORT}/api/products`);
    console.log(`Loc dong S: http://localhost:${PORT}/api/products?series=Galaxy S`);
    console.log(`Loc dong Z: http://localhost:${PORT}/api/products?series=Galaxy Z`);
    console.log(`Loc dong A: http://localhost:${PORT}/api/products?series=Galaxy A`);
    console.log('=========================================');
  });
};

startServer().catch((error) => {
  console.error('[SERVER] Khong the khoi dong server:', error);
  process.exit(1);
});
