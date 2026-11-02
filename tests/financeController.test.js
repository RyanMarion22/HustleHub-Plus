const { test } = require('node:test');
const assert = require('node:assert/strict');

const Transaction = require('../models/Transaction');
const {
  getFinancialSummary
} = require('../controllers/financeController');

const FREELANCER_ID = '507f1f77bcf86cd799439011';
const OTHER_FREELANCER_ID = '507f191e810c19729de860ea';

// Runs the controller with a simulated database response.
// The original database method is restored after every test.
async function runController({
  query = {},
  rows = [],
  databaseError = null
} = {}) {
  const originalAggregate = Transaction.aggregate;

  let capturedPipeline;
  let databaseCalled = false;
  let forwardedError;

  const req = {
    user: {
      id: FREELANCER_ID,
      role: 'freelancer'
    },
    query
  };

  const res = {
    statusCode: 200,
    headers: {},
    body: undefined,

    status(code) {
      this.statusCode = code;
      return this;
    },

    set(name, value) {
      this.headers[name] = value;
      return this;
    },

    json(body) {
      this.body = body;
      return this;
    }
  };

  Transaction.aggregate = async (pipeline) => {
    databaseCalled = true;
    capturedPipeline = pipeline;

    if (databaseError) {
      throw databaseError;
    }

    return rows;
  };

  try {
    await getFinancialSummary(req, res, (error) => {
      forwardedError = error;
    });
  } finally {
    Transaction.aggregate = originalAggregate;
  }

  return {
    res,
    capturedPipeline,
    databaseCalled,
    forwardedError
  };
}

test('uses the authenticated freelancer ID instead of a query ID', async () => {
  const result = await runController({
    query: {
      taxYear: '2027',
      freelancerId: OTHER_FREELANCER_ID
    }
  });

  const filter = result.capturedPipeline[0].$match;

  assert.equal(filter.freelancer.toString(), FREELANCER_ID);
  assert.notEqual(
    filter.freelancer.toString(),
    OTHER_FREELANCER_ID
  );
});

test('filters for completed simulated ZAR booking payments', async () => {
  const result = await runController();
  const filter = result.capturedPipeline[0].$match;

  assert.equal(filter.status, 'simulated_completed');
  assert.equal(filter.type, 'booking_payment');
  assert.equal(filter.currency, 'ZAR');
});

test('uses an inclusive South African tax-year start', async () => {
  const result = await runController();
  const dates = result.capturedPipeline[0].$match.createdAt;

  assert.equal(
    dates.$gte.toISOString(),
    '2026-02-28T22:00:00.000Z'
  );

  assert.equal(Object.hasOwn(dates, '$gt'), false);
});

test('uses an exclusive cutoff capped at now or the tax-year end', async () => {
  const before = Date.now();
  const result = await runController();
  const after = Date.now();

  const dates = result.capturedPipeline[0].$match.createdAt;
  const yearEnd = Date.parse('2027-03-01T00:00:00+02:00');
  const cutoff = dates.$lt.getTime();

  assert.ok(cutoff >= Math.min(before, yearEnd));
  assert.ok(cutoff <= Math.min(after, yearEnd));
  assert.equal(Object.hasOwn(dates, '$lte'), false);
});

test('groups transaction months using South African time', async () => {
  const result = await runController();

  const grouping =
    result.capturedPipeline[1].$group._id.$dateToString;

  assert.equal(grouping.format, '%Y-%m');
  assert.equal(grouping.date, '$createdAt');
  assert.equal(grouping.timezone, 'Africa/Johannesburg');
});

test('returns twelve zero-income months when no transactions exist', async () => {
  const result = await runController();
  const body = result.res.body;

  assert.equal(result.res.statusCode, 200);
  assert.equal(result.forwardedError, undefined);
  assert.equal(body.summary.totalIncome, 0);
  assert.equal(body.summary.transactionCount, 0);
  assert.equal(body.summary.estimatedTax, 0);

  const expectedMonths = [
    '2026-03', '2026-04', '2026-05', '2026-06',
    '2026-07', '2026-08', '2026-09', '2026-10',
    '2026-11', '2026-12', '2027-01', '2027-02'
  ];

  assert.deepEqual(
    body.monthlyIncome.map((month) => month.month),
    expectedMonths
  );

  for (const month of body.monthlyIncome) {
    assert.equal(month.income, 0);
    assert.equal(month.transactionCount, 0);
  }
});

test('combines monthly results and calculates tax on total income', async () => {
  const result = await runController({
    rows: [
      {
        _id: '2026-03',
        incomeCents: 6000000,
        transactionCount: 2
      },
      {
        _id: '2026-04',
        incomeCents: 4000000,
        transactionCount: 1
      }
    ]
  });

  const body = result.res.body;

  assert.equal(body.summary.totalIncome, 100000);
  assert.equal(body.summary.transactionCount, 3);
  assert.equal(body.summary.estimatedTax, 180);
  assert.equal(body.summary.incomeAfterEstimatedTax, 99820);

  assert.equal(body.monthlyIncome[0].income, 60000);
  assert.equal(body.monthlyIncome[1].income, 40000);
  assert.equal(body.monthlyIncome[2].income, 0);
});

test('preserves cents when combining monthly results', async () => {
  const result = await runController({
    rows: [
      {
        _id: '2026-03',
        incomeCents: 10001,
        transactionCount: 1
      },
      {
        _id: '2026-04',
        incomeCents: 20002,
        transactionCount: 1
      }
    ]
  });

  assert.equal(result.res.body.summary.totalIncome, 300.03);
  assert.equal(
    result.res.body.summary.incomeAfterEstimatedTax,
    300.03
  );
});

test('rejects unsupported or malformed tax years before querying', async () => {
  for (const taxYear of [
    '2026',
    '2028',
    '',
    'abc',
    ['2027', '2026'],
    { year: '2027' }
  ]) {
    const result = await runController({
      query: { taxYear }
    });

    assert.equal(result.res.statusCode, 400);
    assert.equal(result.res.body.success, false);
    assert.equal(result.databaseCalled, false);
  }
});

test('accepts an explicit supported tax year', async () => {
  const result = await runController({
    query: { taxYear: '2027' }
  });

  assert.equal(result.res.statusCode, 200);
  assert.equal(result.res.body.taxYear, 2027);
});

test('marks financial responses as non-cacheable', async () => {
  const result = await runController();

  assert.equal(result.res.headers['Cache-Control'], 'no-store');
});

test('forwards database failures to the error handler', async () => {
  const databaseError = new Error('Simulated database failure');

  const result = await runController({ databaseError });

  assert.equal(result.forwardedError, databaseError);
  assert.equal(result.res.body, undefined);
});