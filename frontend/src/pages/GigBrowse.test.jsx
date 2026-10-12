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
import { MemoryRouter } from 'react-router';

import GigBrowse from './GigBrowse';
import { getGigs } from '../services/gigService';

vi.mock('../services/gigService', () => ({
  getGigs: vi.fn()
}));

const testGig = {
  _id: 'gig123',
  title: 'Professional Website Development',
  description: 'I will create a responsive website for your business.',
  category: 'Web Development',
  price: 1500,
  owner: {
    name: 'Test Freelancer'
  }
};

function renderPage() {
  return render(
    <MemoryRouter>
      <GigBrowse />
    </MemoryRouter>
  );
}

describe('Gig browsing', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    getGigs.mockResolvedValue({
      success: true,
      gigs: [testGig]
    });
  });

  it('renders available gigs', async () => {
    renderPage();

    expect(
      screen.getByRole('heading', {
        name: /find the right freelancer/i
      })
    ).toBeInTheDocument();

    expect(
      await screen.findByText(testGig.title)
    ).toBeInTheDocument();

    expect(
      screen.getByText('Test Freelancer', {
        exact: false
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', {
        name: /view details/i
      })
    ).toHaveAttribute('href', '/gigs/gig123');
  });

  it('sends the search text to the gig service', async () => {
    const user = userEvent.setup();

    renderPage();

    await user.type(
      screen.getByRole('searchbox', {
        name: /search gigs/i
      }),
      'website'
    );

    await waitFor(() => {
      expect(getGigs).toHaveBeenCalledWith({
        search: 'website',
        category: ''
      });
    });
  });

  it('filters gigs by category', async () => {
    const user = userEvent.setup();

    renderPage();

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: /category/i
      }),
      'Web Development'
    );

    await waitFor(() => {
      expect(getGigs).toHaveBeenCalledWith({
        search: '',
        category: 'Web Development'
      });
    });
  });

  it('shows a message when no gigs are available', async () => {
    getGigs.mockResolvedValue({
      success: true,
      gigs: []
    });

    renderPage();

    expect(
      await screen.findByText(/no gigs found/i)
    ).toBeInTheDocument();
  });

  it('handles API errors gracefully', async () => {
    getGigs.mockRejectedValue(
      new Error('Unable to load gigs.')
    );

    renderPage();

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Unable to load gigs.');
  });
});
