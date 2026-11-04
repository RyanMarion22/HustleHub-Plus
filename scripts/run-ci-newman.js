const path = require('node:path');
const fs = require('node:fs');
const newman = require('newman');

const password = process.env.CI_TEST_PASSWORD;

if (!password) {
  console.error(
    'CI_TEST_PASSWORD is missing. Set it and run seed-ci-users.js first.'
  );
  process.exit(1);
}

const collectionPath = path.join(
  __dirname,
  '..',
  'postman',
  'Hustlehub Part 3.postman_collection.json'
);

const certificatePath = path.join(
  __dirname,
  '..',
  'cert',
  'docker',
  'rootCA.pem'
);

if (!fs.existsSync(certificatePath)) {
  console.error('The Docker rootCA.pem certificate is missing.');
  process.exit(1);
}

const collection = JSON.parse(
  fs.readFileSync(collectionPath, 'utf8')
);

newman.run(
  {
    collection,

    environment: {
      name: 'HustleHub isolated CI tests',
      values: [
        {
          key: 'freelancerEmail',
          value: 'freelancer@hustlehub.example',
          enabled: true
        },
        {
          key: 'freelancerPassword',
          value: password,
          enabled: true
        },
        {
          key: 'clientEmail',
          value: 'client@hustlehub.example',
          enabled: true
        },
        {
          key: 'clientPassword',
          value: password,
          enabled: true
        }
      ]
    },

    reporters: ['cli'],
    sslExtraCaCerts: certificatePath,
    insecure: false,
    timeoutRequest: 15000,
    timeoutScript: 10000
  },
  (error, summary) => {
    if (error) {
      console.error('Newman could not complete:', error.message);
      process.exitCode = 1;
      return;
    }

    const failures = summary?.run?.failures;
    const assertionCount = summary?.run?.stats?.assertions?.total || 0;

    if (
      summary?.error ||
      !Array.isArray(failures) ||
      failures.length > 0 ||
      assertionCount === 0
    ) {
      console.error('Finance API checks failed or no assertions ran.');
      process.exitCode = 1;
      return;
    }

    console.log(
      `Finance API checks passed: ${assertionCount} assertions.`
    );
  }
);