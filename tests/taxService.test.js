const { test } = require('node:test');
const assert = require('node:assert/strict');
const { calculateTax } = require('../services/taxService');

test('zero income produces zero tax', () => {
  const result = calculateTax(0);

  assert.equal(result.estimatedTax, 0);
  assert.equal(result.incomeAfterEstimatedTax, 0);
});

test('income at the under-65 threshold produces zero tax', () => {
  assert.equal(calculateTax(99000).estimatedTax, 0);
});

test('R100000 produces R180 estimated tax after the rebate', () => {
  const result = calculateTax(100000);

  assert.equal(result.taxBeforeRebate, 18000);
  assert.equal(result.primaryRebate, 17820);
  assert.equal(result.estimatedTax, 180);
  assert.equal(result.incomeAfterEstimatedTax, 99820);
});

const bracketExamples = [
  [245100, 26298],
  [383100, 62178],
  [530200, 107779],
  [695800, 167395],
  [887000, 241963],
  [1878600, 648519],
  [2000000, 703149]
];

for (const [income, expectedTax] of bracketExamples) {
  test(`R${income} produces R${expectedTax} estimated tax`, () => {
    assert.equal(calculateTax(income).estimatedTax, expectedTax);
  });
}

const boundaryExamples = [
  [245101, 26298.26],
  [383101, 62178.31],
  [530201, 107779.36],
  [695801, 167395.39],
  [887001, 241963.41],
  [1878601, 648519.45]
];

for (const [income, expectedTax] of boundaryExamples) {
  test(`income of R${income} uses the next bracket correctly`, () => {
    assert.equal(calculateTax(income).estimatedTax, expectedTax);
  });
}

test('invalid income inputs are rejected', () => {
  const invalidInputs = [
    -1,
    NaN,
    Infinity,
    '100000',
    null,
    undefined,
    1_000_000_001
  ];

  for (const input of invalidInputs) {
    assert.throws(() => calculateTax(input));
  }
});

test('result identifies the tax year, currency and age assumption', () => {
  const result = calculateTax(100000);

  assert.equal(result.taxYear, 2027);
  assert.equal(result.currency, 'ZAR');
  assert.equal(result.assumedAgeGroup, 'under65');
});

test('money values are rounded to cents', () => {
  const result = calculateTax(100000.12);

  assert.equal(result.taxableIncome, 100000.12);
  assert.equal(result.estimatedTax, 180.02);
  assert.equal(result.incomeAfterEstimatedTax, 99820.10);
});