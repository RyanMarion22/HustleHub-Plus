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

import userEvent from '@testing-library/user-event';

import {
  MemoryRouter,
  Route,
  Routes
} from 'react-router';

import { AuthContext } from '../context/AuthContext';
import BookGig from './BookGig';

import { getGig } from '../services/gigService';
import { createBooking } from '../services/bookingService';

vi.mock('../services/gigService', () => ({
  getGig: vi.fn()
}));

vi.mock('../services/bookingService', () => ({
  createBooking: vi.fn()
}));

const testGig = {
  _id: 'gig123',
  title: 'Website Development',
  description: 'Professional website development service.',
  category: 'Web Development',
  price: 2000,
  deliveryDays: 5,
  owner: {
    name: 'Test Freelancer'
  }
};

const clientAuth = {
  session: {
    token: 'test-client-token',
    user: {
      id: 'client123',
      role: 'client'
    }
  },
  user: {
    id: 'client123',
    role: 'client'
  },
  token: 'test-client-token',
  isAuthenticated: true
};

function renderBooking(auth = clientAuth) {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={['/bookings/new/gig123']}>
        <Routes>
          <Route
            path="/bookings/new/:id"
            element={<BookGig />}
          />
          <Route
            path="/my-bookings"
            element={<h1>Booking History Destination</h1>}
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('Client booking flow', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    getGig.mockResolvedValue({
      success: true,
      gig: testGig
    });

    createBooking.mockResolvedValue({
      success: true,
      message: 'Booking confirmed.'
    });
  });

  it('displays gig details and the simulated payment notice', async () => {
    renderBooking();

    expect(
      await screen.findByRole('heading', {
        name: /confirm your booking/i
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText('Website Development')
    ).toBeInTheDocument();

    expect(
      screen.getByText(/no real money will be deducted/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: /confirm booking/i
      })
    ).toBeEnabled();
  });

  it('creates a booking and navigates to booking history', async () => {
    const user = userEvent.setup();

    renderBooking();

    await screen.findByRole('button', {
      name: /confirm booking/i
    });

    await user.click(
      screen.getByRole('button', {
        name: /confirm booking/i
      })
    );

    await waitFor(() => {
      expect(createBooking).toHaveBeenCalledWith(
        'test-client-token',
        'gig123'
      );
    });

    expect(
      await screen.findByRole('heading', {
        name: 'Booking History Destination'
      })
    ).toBeInTheDocument();
  });

  it('displays an error when the booking fails', async () => {
    createBooking.mockRejectedValue(
      new Error('You have already booked this gig.')
    );

    const user = userEvent.setup();

    renderBooking();

    await screen.findByRole('button', {
      name: /confirm booking/i
    });

    await user.click(
      screen.getByRole('button', {
        name: /confirm booking/i
      })
    );

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent(
      'You have already booked this gig.'
    );

    expect(
      screen.getByRole('button', {
        name: /confirm booking/i
      })
    ).toBeEnabled();
  });

  it('prevents freelancers from booking', () => {
    renderBooking({
      session: {
        token: 'freelancer-token',
        user: {
          id: 'freelancer123',
          role: 'freelancer'
        }
      }
    });

    expect(
      screen.getByRole('heading', {
        name: /booking unavailable/i
      })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('button', {
        name: /confirm booking/i
      })
    ).not.toBeInTheDocument();

    expect(createBooking).not.toHaveBeenCalled();
  });
});
