// SARS individual income tax: 2027 tax year.
// Period: 1 March 2026 to 28 February 2027.
// Source:
// https://www.sars.gov.za/tax-rates/income-tax/rates-of-tax-for-individuals/
//
// Simplified estimate for an individual under 65.
// Excludes other income, deductions, medical credits and tax already paid.

const TAX_YEAR = 2027;
const PRIMARY_REBATE = 17820;

const TAX_BRACKETS = [
  { upper: 245100, lower: 0, base: 0, rate: 0.18 },
  { upper: 383100, lower: 245100, base: 44118, rate: 0.26 },
  { upper: 530200, lower: 383100, base: 79998, rate: 0.31 },
  { upper: 695800, lower: 530200, base: 125599, rate: 0.36 },
  { upper: 887000, lower: 695800, base: 185215, rate: 0.39 },
  { upper: 1878600, lower: 887000, base: 259783, rate: 0.41 },
  { upper: Infinity, lower: 1878600, base: 666339, rate: 0.45 }
];

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function calculateTax(income) {
  if (typeof income !== 'number' || !Number.isFinite(income)) {
    throw new TypeError('Income must be a finite number.');
  }

  // Application validation limit, not a SARS tax rule.
  if (income < 0 || income > 1_000_000_000) {
    throw new RangeError('Income must be between R0 and R1 billion.');
  }

  const taxableIncome = roundMoney(income);

  const bracket = TAX_BRACKETS.find(
    (item) => taxableIncome <= item.upper
  );

  const taxBeforeRebate = roundMoney(
    bracket.base + (taxableIncome - bracket.lower) * bracket.rate
  );

  const estimatedTax = roundMoney(
    Math.max(0, taxBeforeRebate - PRIMARY_REBATE)
  );

  return {
    taxYear: TAX_YEAR,
    currency: 'ZAR',
    taxableIncome,
    taxBeforeRebate,
    primaryRebate: PRIMARY_REBATE,
    estimatedTax,
    incomeAfterEstimatedTax: roundMoney(taxableIncome - estimatedTax),
    assumedAgeGroup: 'under65'
  };
}

module.exports = { calculateTax };