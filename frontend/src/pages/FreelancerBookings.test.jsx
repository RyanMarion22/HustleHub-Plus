import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import {
  render,
  screen,
  waitFor
} from '@testing-library/react';

import { AuthContext } from '../context/AuthContext';
import FreelancerBookings from './FreelancerBookings';

import {
  getFreelancerBookings,
  getFreelancerIncome
} from '../services/bookingService';

vi.mock('../services/bookingService', () => ({
  getFreelancerBookings: vi.fn(),
  getFreelancerIncome: vi.fn()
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

function renderDashboard() {
  return render(
    <AuthContext.Provider value={freelancerAuth}>
      <FreelancerBookings />
    </AuthContext.Provider>
  );
}

describe('Freelancer bookings and income', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    getFreelancerBookings.mockResolvedValue({
      success: true,
      bookings: [
        {
          _id: 'booking123',
          gigTitle: 'Website Development',
          client: {
            name: 'Test Client'
          },
          amount: 2000,
          status: 'confirmed',
          createdAt: '2026-10-12T08:00:00.000Z'
        }
      ]
    });

    getFreelancerIncome.mockResolvedValue({
      success: true,
      totalIncome: 2000,
      totalBookings: 1,
      currency: 'ZAR'
    });
  });

 it('displays the freelancer income total', async () => {
  renderDashboard();

  const incomeHeading = await screen.findByText(
    'Total Simulated Income'
  );

  const incomeCard = incomeHeading.parentElement;

  expect(incomeCard).not.toBeNull();

  const normalise = (value) =>
    value
      .replace(/[\s\u00A0\u202F,]/g, '')
      .toUpperCase();

  await waitFor(() => {
    expect(
      normalise(incomeCard.textContent)
    ).toContain('R2000');
  });

  expect(
    screen.getByText('Total Bookings')
  ).toBeInTheDocument();
});

  it('displays received bookings', async () => {
    renderDashboard();

    expect(
      await screen.findByText('Website Development')
    ).toBeInTheDocument();

    expect(
      screen.getByText(/test client/i)
    ).toBeInTheDocument();

    expect(
      getFreelancerBookings
    ).toHaveBeenCalledWith('test-freelancer-token');

    expect(
      getFreelancerIncome
    ).toHaveBeenCalledWith('test-freelancer-token');
  });

  it('displays an error when the income service fails', async () => {
    getFreelancerIncome.mockRejectedValue(
      new Error('Unable to load income.')
    );

    renderDashboard();

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Unable to load income.');
  });

  it('handles a freelancer with no bookings', async () => {
    getFreelancerBookings.mockResolvedValue({
      success: true,
      bookings: []
    });

    getFreelancerIncome.mockResolvedValue({
      success: true,
      totalIncome: 0,
      totalBookings: 0,
      currency: 'ZAR'
    });

    renderDashboard();

    expect(
      await screen.findByText(
        /no clients have booked your gigs yet/i
      )
    ).toBeInTheDocument();
  });
});
