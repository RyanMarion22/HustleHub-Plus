import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import { getFinancialSummary } from './bookingService';

describe('Financial summary API service', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());

    // The shared request helper logs errors.
    // Silence expected errors during these tests.
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('requests the supported tax year with the freelancer token', async () => {
    const responseData = {
      success: true,
      taxYear: 2027,
      currency: 'ZAR',
      simulated: true,
      summary: {
        totalIncome: 100000,
        transactionCount: 3,
        estimatedTax: 180,
        incomeAfterEstimatedTax: 99820
      },
      monthlyIncome: []
    };

    fetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => responseData
    });

    const result = await getFinancialSummary('test-token');

    expect(fetch).toHaveBeenCalledWith(
      '/api/transactions/financial-summary?taxYear=2027',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          Accept: 'application/json',
          Authorization: 'Bearer test-token'
        })
      })
    );

    expect(result).toEqual(responseData);
  });

  it('preserves the API error message and status for denied access', async () => {
    fetch.mockResolvedValue({
      ok: false,
      status: 403,
      json: async () => ({
        success: false,
        message: 'You do not have permission to perform this action.'
      })
    });

    await expect(
      getFinancialSummary('client-token')
    ).rejects.toMatchObject({
      message: 'You do not have permission to perform this action.',
      status: 403
    });
  });

  it('returns a helpful error when the backend cannot be reached', async () => {
    fetch.mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(
      getFinancialSummary('test-token')
    ).rejects.toThrow(
      'Cannot connect to HustleHub+. Check that the backend is running.'
    );
  });
});