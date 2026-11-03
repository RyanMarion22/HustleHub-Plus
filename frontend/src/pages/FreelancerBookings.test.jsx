import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import { render, screen } from '@testing-library/react';
import { AuthContext } from '../context/AuthContext';
import FreelancerBookings from './FreelancerBookings';

import {
  getFreelancerBookings,
  getFinancialSummary
} from '../services/bookingService';

vi.mock('../services/bookingService', () => ({
  getFreelancerBookings: vi.fn(),
  getFinancialSummary: vi.fn()
}));

const freelancerAuth = {
  session: {
    token: 'test-freelancer-token',
    user: {
      id: 'freelancer123',
      role: 'freelancer'
    }
  }
};

function financialResponse() {
  return {
    success: true,
    taxYear: 2027,
    currency: 'ZAR',
    simulated: true,
    generatedAt: '2026-11-03T12:00:00.000Z',
    period: {
      startDate: '2026-03-01',
      endDate: '2027-02-28',
      timezone: 'Africa/Johannesburg'
    },
    summary: {
      totalIncome: 100000,
      transactionCount: 2,
      estimatedTax: 180,
      incomeAfterEstimatedTax: 99820
    },
    tax: {
      taxBeforeRebate: 18000,
      primaryRebate: 17820,
      estimatedTax: 180
    },
    monthlyIncome: Array.from({ length: 12 }, (_, index) => {
      const date = new Date(Date.UTC(2026, index + 2, 1));

      return {
        month: date.toISOString().slice(0, 7),
        label: date.toLocaleDateString('en-ZA', {
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC'
        }),
        income: index === 0 ? 60000 : index === 1 ? 40000 : 0,
        transactionCount: index < 2 ? 1 : 0
      };
    }),
    assumptions: [
      'This is an estimate for an individual under 65.',
      'This is not a final SARS assessment.'
    ]
  };
}

function renderDashboard() {
  return render(
    <AuthContext.Provider value={freelancerAuth}>
      <FreelancerBookings />
    </AuthContext.Provider>
  );
}

function expectedMoney(value) {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}

describe('Freelancer financial dashboard', () => {
  beforeEach(() => {
    vi.resetAllMocks();

    getFreelancerBookings.mockResolvedValue({
      success: true,
      bookings: [
        {
          _id: 'booking123',
          gigTitle: 'Website Development',
          client: { name: 'Test Client' },
          amount: 60000,
          status: 'confirmed',
          createdAt: '2026-03-01T08:00:00.000Z'
        }
      ]
    });

    getFinancialSummary.mockResolvedValue(financialResponse());
  });

  it('displays the financial summary cards', async () => {
  renderDashboard();

  await screen.findByText('Tax year 2027');

  expect(
    screen.getByLabelText('Simulated income')
      .querySelector('.finance-value').textContent
  ).toBe(expectedMoney(100000));

  expect(
    screen.getByLabelText('Estimated tax')
      .querySelector('.finance-value').textContent
  ).toBe(expectedMoney(180));

  expect(
    screen.getByLabelText('Income after estimated tax')
      .querySelector('.finance-value').textContent
  ).toBe(expectedMoney(99820));

  expect(
    screen.getByLabelText('Included transactions')
      .querySelector('.finance-value').textContent
  ).toBe('2');
});

  it('calls both services with the authenticated token', async () => {
    renderDashboard();

    await screen.findByText('Tax year 2027');

    expect(getFreelancerBookings)
      .toHaveBeenCalledWith('test-freelancer-token');

    expect(getFinancialSummary)
      .toHaveBeenCalledWith('test-freelancer-token');
  });

  it('shows twelve monthly bars using one scale', async () => {
    renderDashboard();

    await screen.findByText('Tax year 2027');

    const meters = screen.getAllByRole('meter');
    expect(meters).toHaveLength(12);

    expect(
      screen.getByRole('meter', {
        name: 'March 2026 simulated income'
      })
    ).toHaveAttribute('value', '60000');

    for (const meter of meters) {
      expect(meter).toHaveAttribute('max', '60000');
    }
  });

  it('retains the received booking list', async () => {
    renderDashboard();

    expect(
      await screen.findByText('Website Development')
    ).toBeInTheDocument();

    expect(screen.getByText('Test Client')).toBeInTheDocument();
  });

  it('displays the estimate assumptions and tax period', async () => {
    renderDashboard();

    expect(
      await screen.findByText(
        'This is an estimate for an individual under 65.'
      )
    ).toBeInTheDocument();

    expect(
      screen.getByText('This is not a final SARS assessment.')
    ).toBeInTheDocument();

    expect(
      screen.getByText('2026-03-01 to 2027-02-28')
    ).toBeInTheDocument();
  });

  it('handles a freelancer without income or bookings', async () => {
    const empty = financialResponse();

    empty.summary = {
      totalIncome: 0,
      transactionCount: 0,
      estimatedTax: 0,
      incomeAfterEstimatedTax: 0
    };

    empty.tax.taxBeforeRebate = 0;
    empty.tax.estimatedTax = 0;

    empty.monthlyIncome = empty.monthlyIncome.map((month) => ({
      ...month,
      income: 0,
      transactionCount: 0
    }));

    getFinancialSummary.mockResolvedValue(empty);
    getFreelancerBookings.mockResolvedValue({ bookings: [] });

    renderDashboard();

    expect(
      await screen.findByText(
        'No simulated income has been recorded for this tax year.'
      )
    ).toBeInTheDocument();

    expect(
      screen.getByText('No clients have booked your gigs yet.')
    ).toBeInTheDocument();

    expect(screen.getAllByRole('meter')).toHaveLength(12);
  });

  it('shows an error instead of financial figures when loading fails', async () => {
    getFinancialSummary.mockRejectedValue(
      new Error('Unable to load financial summary.')
    );

    renderDashboard();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to load financial summary.'
    );

    expect(
      screen.queryByLabelText('Simulated income')
    ).not.toBeInTheDocument();
  });

  it('shows a loading message while requests are pending', () => {
    getFinancialSummary.mockImplementation(
      () => new Promise(() => {})
    );

    renderDashboard();

    expect(screen.getByRole('status'))
      .toHaveTextContent('Loading dashboard...');

    expect(
      screen.getByRole('button', { name: 'Loading...' })
    ).toBeDisabled();
  });
});