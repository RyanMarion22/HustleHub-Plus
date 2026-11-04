const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

async function main() {
  // This script deliberately does not load the project's .env file.
  const uri =
    process.env.CI_MONGO_URI ||
    'mongodb://127.0.0.1:27018/?replicaSet=rs0&directConnection=true';

  const target = new URL(uri);

  const allowedHosts = ['127.0.0.1', 'localhost', 'mongo'];

  if (
    target.protocol !== 'mongodb:' ||
    !allowedHosts.includes(target.hostname) ||
    target.username ||
    target.password
  ) {
    throw new Error(
      'Test accounts may only be created in the local CI MongoDB service.'
    );
  }

  const password = process.env.CI_TEST_PASSWORD;

  if (
    !password ||
    password.length < 16 ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    throw new Error(
      'Set CI_TEST_PASSWORD to a password of at least 16 characters ' +
      'and no more than 72 UTF-8 bytes.'
    );
  }

  const connection = mongoose.createConnection(uri, {
    dbName: 'hustlehub_ci',
    serverSelectionTimeoutMS: 15000
  });

  try {
    await connection.asPromise();

    const CiUser = connection.model('User', User.schema);

    await CiUser.init();

    const passwordHash = await bcrypt.hash(password, 10);

    const accounts = [
      {
        name: 'CI Freelancer',
        email: 'freelancer@hustlehub.example',
        role: 'freelancer'
      },
      {
        name: 'CI Client',
        email: 'client@hustlehub.example',
        role: 'client'
      }
    ];

    for (const account of accounts) {
      await CiUser.findOneAndUpdate(
        { email: account.email },
        {
          $set: {
            ...account,
            password: passwordHash
          }
        },
        {
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true
        }
      );

      const saved = await CiUser.findOne({
        email: account.email
      }).select('+password');

      if (
        !saved ||
        saved.role !== account.role ||
        !(await bcrypt.compare(password, saved.password))
      ) {
        throw new Error(`Verification failed for ${account.role}.`);
      }
    }

    console.log(
      'Created or updated and verified 2 test accounts in hustlehub_ci.'
    );
  } finally {
    await connection.close();
  }
}

main().catch((error) => {
  console.error('CI account setup failed:', error.message);
  process.exitCode = 1;
});