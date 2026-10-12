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
import { MemoryRouter, Route, Routes } from 'react-router';

import { AuthContext } from '../context/AuthContext';
import GigForm from './GigForm';

import {
  createGig,
  getMyGigById,
  updateGig
} from '../services/gigService';

vi.mock('../services/gigService', () => ({
  createGig: vi.fn(),
  getMyGigById: vi.fn(),
  updateGig: vi.fn()
}));

const auth = {
  token: 'test-freelancer-token',
  user: {
    id: 'freelancer123',
    role: 'freelancer'
  },
  isAuthenticated: true
};

function renderForm(path = '/gigs/new') {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/gigs/new" element={<GigForm />} />
          <Route path="/gigs/:id/edit" element={<GigForm />} />
          <Route
            path="/my-gigs"
            element={<h1>My Gigs Destination</h1>}
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

async function fillGig(user, price = '1500') {
  await user.type(
    screen.getByRole('textbox', {
      name: /gig title/i
    }),
    'Professional Website Development'
  );

  await user.type(
    screen.getByRole('textbox', {
      name: /description/i
    }),
    'I will build a responsive business website.'
  );

  await user.clear(
    screen.getByRole('spinbutton', {
      name: /price/i
    })
  );

  await user.type(
    screen.getByRole('spinbutton', {
      name: /price/i
    }),
    price
  );
}

describe('Gig management form', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    createGig.mockResolvedValue({
      success: true
    });
  });

  it('renders the gig creation form', () => {
    renderForm();

    expect(
      screen.getByRole('heading', {
        name: /create a gig/i
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: /publish gig/i
      })
    ).toBeInTheDocument();
  });

  it('creates a gig with valid data', async () => {
    const user = userEvent.setup();

    renderForm();

    await fillGig(user);

    await user.click(
      screen.getByRole('button', {
        name: /publish gig/i
      })
    );

    await waitFor(() => {
      expect(createGig).toHaveBeenCalledWith(
        'test-freelancer-token',
        expect.objectContaining({
          title: 'Professional Website Development',
          category: 'Web Development',
          price: 1500,
          deliveryDays: 3
        })
      );
    });

    expect(
      await screen.findByRole('heading', {
        name: 'My Gigs Destination'
      })
    ).toBeInTheDocument();
  });

  it('rejects a price above the allowed maximum', async () => {
    const user = userEvent.setup();

    renderForm();

    await fillGig(user, '1000001');

    // The input itself has a max attribute, so native
    // form validation prevents submission.
    expect(
      screen.getByRole('spinbutton', {
        name: /price/i
      })
    ).toBeInvalid();

    expect(createGig).not.toHaveBeenCalled();
  });

  it('displays backend errors without navigating away', async () => {
    createGig.mockRejectedValue(
      new Error('Gig could not be created.')
    );

    const user = userEvent.setup();

    renderForm();

    await fillGig(user);

    await user.click(
      screen.getByRole('button', {
        name: /publish gig/i
      })
    );

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Gig could not be created.');

    expect(
      screen.getByRole('heading', {
        name: /create a gig/i
      })
    ).toBeInTheDocument();
  });
});
