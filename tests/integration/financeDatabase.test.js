require('dotenv').config();

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const mongoose = require('mongoose');

const Transaction = require('../../models/Transaction');
const {
  getFinancialSummary
} = require('../../controllers/financeController');

test('financial summary with real MongoDB data', async (t) => {
  assert.ok(
    process.env.MONGO_URI,
    'MONGO_URI must be configured in the root .env file.'
  );

  const connection = mongoose.createConnection(process.env.MONGO_URI, {
    dbName: 'hustlehub_finance_tests',
    serverSelectionTimeoutMS: 15000
  });

  const originalAggregate = Transaction.aggregate;
  let collection;
  let collectionCreated = false;

  const freelancerA = new mongoose.Types.ObjectId();
  const freelancerB = new mongoose.Types.ObjectId();
  const freelancerWithoutIncome = new mongoose.Types.ObjectId();

  // Each run gets its own collection.
  const collectionName =
    `finance_${randomUUID().replaceAll('-', '')}`;

  function transaction(amount, timestamp, overrides = {}) {
    return {
      freelancer: freelancerA,
      amount,
      createdAt: new Date(timestamp),
      status: 'simulated_completed',
      type: 'booking_payment',
      currency: 'ZAR',
      ...overrides
    };
  }

  async function getSummary(freelancerId, query = {}) {
    let body;
    let statusCode = 200;
    let forwardedError;

    const req = {
      user: {
        id: freelancerId.toString(),
        role: 'freelancer'
      },
      query
    };

    const res = {
      status(code) {
        statusCode = code;
        return this;
      },

      set() {
        return this;
      },

      json(value) {
        body = value;
        return this;
      }
    };

    await getFinancialSummary(req, res, (error) => {
      forwardedError = error;
    });

    if (forwardedError) {
      throw forwardedError;
    }

    assert.equal(statusCode, 200);
    return body;
  }

  try {
    await connection.asPromise();

    collection = await connection.db.createCollection(collectionName);
    collectionCreated = true;

    await collection.insertMany([
      // Included: exactly at the start of the South African tax year.
      transaction(60000, '2026-03-01T00:00:00+02:00'),

      // Included: April in South Africa, although still March in UTC.
      transaction(40000, '2026-04-01T00:30:00+02:00'),

      // Excluded: one millisecond before the tax year begins.
      transaction(500000, '2026-02-28T23:59:59.999+02:00'),

      // Excluded: exactly at the next tax year's start.
      transaction(500000, '2027-03-01T00:00:00+02:00'),

      // Excluded: after the tax year.
      transaction(500000, '2027-03-02T12:00:00+02:00'),

      // Belongs only to freelancer B.
      transaction(9000, '2026-05-01T12:00:00+02:00', {
        freelancer: freelancerB
      }),

      // Excluded by currency.
      transaction(500000, '2026-05-01T12:00:00+02:00', {
        currency: 'USD'
      }),

      // Excluded by payment status.
      transaction(500000, '2026-05-01T12:00:00+02:00', {
        status: 'pending'
      }),

      // Excluded by transaction type.
      transaction(500000, '2026-05-01T12:00:00+02:00', {
        type: 'refund'
      })
    ]);

    // Execute the controller's actual pipeline against our test collection.
    // This redirects database access; it does not simulate query results.
    Transaction.aggregate = (pipeline) => {
      return collection.aggregate(pipeline).toArray();
    };

    await t.test('includes only eligible income for freelancer A', async () => {
      const body = await getSummary(freelancerA);

      assert.equal(body.summary.totalIncome, 100000);
      assert.equal(body.summary.transactionCount, 2);
      assert.equal(body.summary.estimatedTax, 180);
      assert.equal(body.summary.incomeAfterEstimatedTax, 99820);
    });

    await t.test('places boundary transactions in South African months', async () => {
      const body = await getSummary(freelancerA);

      const march = body.monthlyIncome.find(
        (month) => month.month === '2026-03'
      );

      const april = body.monthlyIncome.find(
        (month) => month.month === '2026-04'
      );

      assert.equal(march.income, 60000);
      assert.equal(march.transactionCount, 1);
      assert.equal(april.income, 40000);
      assert.equal(april.transactionCount, 1);
    });

    await t.test('freelancer B sees only their own income', async () => {
      const body = await getSummary(freelancerB);

      assert.equal(body.summary.totalIncome, 9000);
      assert.equal(body.summary.transactionCount, 1);
    });

    await t.test('a query parameter cannot select another freelancer', async () => {
      const body = await getSummary(freelancerA, {
        taxYear: '2027',
        freelancerId: freelancerB.toString()
      });

      assert.equal(body.summary.totalIncome, 100000);
      assert.equal(body.summary.transactionCount, 2);
    });

    await t.test('a freelancer with no transactions receives zero totals', async () => {
      const body = await getSummary(freelancerWithoutIncome);

      assert.equal(body.summary.totalIncome, 0);
      assert.equal(body.summary.transactionCount, 0);
      assert.equal(body.summary.estimatedTax, 0);
      assert.equal(body.monthlyIncome.length, 12);

      assert.ok(
        body.monthlyIncome.every((month) => month.income === 0)
      );
    });
  } finally {
    Transaction.aggregate = originalAggregate;

    try {
      // Remove only the temporary collection created by this test run.
      if (collectionCreated) {
        await collection.drop();
      }
    } finally {
      await connection.close();
    }
  }
});