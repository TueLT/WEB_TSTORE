const path = require('path');

const { loadEnvFile } = require('../src/config/env');
const { connectMongoDB, disconnectMongoDB } = require('../src/config/mongodb');
const { User } = require('../src/models');
const { hashPassword } = require('../src/utils/security');

loadEnvFile(path.join(__dirname, '..', '.env'));

const adminAccount = {
  id: process.env.ADMIN_SEED_ID || 'u_admin_002',
  fullName: process.env.ADMIN_SEED_NAME || 'Admin TSTORE 2',
  phone: process.env.ADMIN_SEED_PHONE || '0900000002',
  email: process.env.ADMIN_SEED_EMAIL || 'admin2@tstore.vn',
  password: process.env.ADMIN_SEED_PASSWORD || '123456',
  role: 'admin',
};

const upsertAdmin = async () => {
  await connectMongoDB();

  await User.updateOne(
    { id: adminAccount.id },
    {
      $set: {
        id: adminAccount.id,
        fullName: adminAccount.fullName,
        phone: adminAccount.phone,
        email: adminAccount.email,
        passwordHash: hashPassword(adminAccount.password),
        role: adminAccount.role,
      },
      $setOnInsert: {
        createdAt: new Date().toISOString(),
      },
    },
    { upsert: true }
  );

  const admin = await User.findOne(
    { id: adminAccount.id },
    {
      _id: 0,
      id: 1,
      fullName: 1,
      phone: 1,
      email: 1,
      role: 1,
    }
  ).lean();

  console.log(JSON.stringify(admin, null, 2));
};

upsertAdmin()
  .catch((error) => {
    console.error('[Admin] Khong the tao/cap nhat admin:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectMongoDB().catch(() => {});
  });
