const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const { calculateTax } = require('../services/taxService');

// South African local midnight, represented with its UTC offset.
const PERIOD_START = new Date('2026-03-01T00:00:00+02:00');
const PERIOD_END = new Date('2027-03-01T00:00:00+02:00');

const MONTH_NAMES = [
  'January', 'February', 'March', 'April',
  'May', 'June', 'July', 'August',
  'September', 'October', 'November', 'December'
];

exports.getFinancialSummary = async (req, res, next) => {
  try {
    const requestedYear = req.query.taxYear;

    // Only this year's tax table has been implemented and verified.
    if (requestedYear !== undefined && requestedYear !== '2027') {
      return res.status(400).json({
        success: false,
        message: 'Only taxYear=2027 is currently supported.'
      });
    }

    const generatedAt = new Date();

    // Do not include future-dated transactions.
    const cutoff = new Date(
      Math.min(generatedAt.getTime(), PERIOD_END.getTime())
    );

    const rows = await Transaction.aggregate([
      {
        $match: {
          freelancer: new mongoose.Types.ObjectId(req.user.id),
          status: 'simulated_completed',
          type: 'booking_payment',
          currency: 'ZAR',
          createdAt: {
            $gte: PERIOD_START,
            $lt: cutoff
          }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m',
              date: '$createdAt',
              timezone: 'Africa/Johannesburg'
            }
          },
          incomeCents: {
            $sum: {
              $round: [
                { $multiply: ['$amount', 100] },
                0
              ]
            }
          },
          transactionCount: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const rowsByMonth = new Map(
      rows.map((row) => [row._id, row])
    );

    // Always return all 12 months, from March to February.
    const monthlyIncome = Array.from({ length: 12 }, (_, index) => {
      const date = new Date(Date.UTC(2026, 2 + index, 1));
      const year = date.getUTCFullYear();
      const monthIndex = date.getUTCMonth();

      const month = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
      const row = rowsByMonth.get(month);

      return {
        month,
        label: `${MONTH_NAMES[monthIndex]} ${year}`,
        income: (row?.incomeCents || 0) / 100,
        transactionCount: row?.transactionCount || 0
      };
    });

    const totalIncomeCents = rows.reduce(
      (sum, row) => sum + row.incomeCents,
      0
    );

    const transactionCount = rows.reduce(
      (sum, row) => sum + row.transactionCount,
      0
    );

    const totalIncome = totalIncomeCents / 100;
    const tax = calculateTax(totalIncome);

    // Financial responses should not be cached.
    res.set('Cache-Control', 'no-store');

    return res.status(200).json({
      success: true,
      taxYear: 2027,
      currency: 'ZAR',
      simulated: true,
      generatedAt: generatedAt.toISOString(),

      period: {
        startDate: '2026-03-01',
        endDate: '2027-02-28',
        timezone: 'Africa/Johannesburg'
      },

      summary: {
        totalIncome,
        transactionCount,
        estimatedTax: tax.estimatedTax,
        incomeAfterEstimatedTax: tax.incomeAfterEstimatedTax
      },

      tax,
      monthlyIncome,

      assumptions: [
        'This is an estimate for an individual under 65.',
        'Income consists of simulated completed ZAR booking payments.',
        'Recorded income is treated as taxable income for this estimate.',
        'Other income, deductible expenses, medical credits and tax already paid are excluded.',
        'The estimate uses recorded income to date and does not forecast future earnings.',
        'Zero monthly income means no included transactions; it is not a forecast.',
        'This is not a final SARS assessment.'
      ]
    });
  } catch (error) {
    next(error);
  }
};