import { test, expect } from '@playwright/test';

function money(value) {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}

function waitForSummary(page) {
  return page.waitForResponse((response) => {
    const url = new URL(response.url());

    return (
      url.pathname === '/api/transactions/financial-summary' &&
      response.request().method() === 'GET'
    );
  });
}

async function checkDashboard(page, data) {
  await expect(
    page.getByRole('heading', {
      name: 'Bookings & Income',
      exact: true
    })
  ).toBeVisible();

  const cards = [
    ['Simulated income', money(data.summary.totalIncome)],
    ['Estimated tax', money(data.summary.estimatedTax)],
    [
      'Income after estimated tax',
      money(data.summary.incomeAfterEstimatedTax)
    ],
    ['Included transactions', String(data.summary.transactionCount)]
  ];

  for (const [label, expectedValue] of cards) {
    const card = page.getByLabel(label, { exact: true });

    await expect(card).toBeVisible();
    await expect(card.locator('.finance-value')).toHaveText(
      expectedValue
    );
  }

  await expect(
    page.getByText(`Tax year ${data.taxYear}`, { exact: true })
  ).toBeVisible();

  expect(data.monthlyIncome).toHaveLength(12);
  await expect(page.locator('meter')).toHaveCount(12);

  const maximum = Math.max(
    1,
    ...data.monthlyIncome.map((month) => month.income)
  );

  for (const month of data.monthlyIncome) {
    const bar = page.getByLabel(
      `${month.label} simulated income`,
      { exact: true }
    );

    await expect(bar).toHaveAttribute('value', String(month.income));
    await expect(bar).toHaveAttribute('max', String(maximum));
    await expect(bar).toHaveAttribute(
      'aria-valuetext',
      money(month.income)
    );
  }

  for (const assumption of data.assumptions) {
    await expect(
      page.getByText(assumption, { exact: true })
    ).toBeVisible();
  }

  await expect(
    page.getByRole('heading', {
      name: 'Bookings Received',
      exact: true
    })
  ).toBeVisible();
}

test('logged-out visitors cannot view the financial dashboard', async ({
  page
}) => {
  await page.goto('/freelancer/bookings');

  await expect(page).toHaveURL(/\/login(?:[?#].*)?$/);

  await expect(
    page.getByRole('heading', { name: 'Log in', exact: true })
  ).toBeVisible();

  await expect(page.locator('.finance-card')).toHaveCount(0);
});

test('freelancer can log in, view real financial data and refresh', async ({
  page
}) => {
  const email = process.env.E2E_FREELANCER_EMAIL;
  const password = process.env.E2E_FREELANCER_PASSWORD;

  if (!email || !password) {
    throw new Error(
      'Set E2E_FREELANCER_EMAIL and E2E_FREELANCER_PASSWORD ' +
      'in the terminal before running this test.'
    );
  }

  await page.goto('/login');

  await page.getByLabel('Email address', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);

  const loginResponsePromise = page.waitForResponse((response) => {
    return (
      new URL(response.url()).pathname === '/api/auth/login' &&
      response.request().method() === 'POST'
    );
  });

  await page.getByRole('button', {
    name: 'Log in',
    exact: true
  }).click();

  const loginResponse = await loginResponsePromise;
  expect(loginResponse.status()).toBe(200);

  const loginData = await loginResponse.json();
  expect(loginData.user.role).toBe('freelancer');

  await expect(
    page.getByText('You are logged in successfully.', { exact: true })
  ).toBeVisible();

  // Use the website link to preserve the in-memory login session.
  const summaryResponsePromise = waitForSummary(page);

  await page.getByRole('link', {
    name: 'Bookings & Income',
    exact: true
  }).click();

  await expect(page).toHaveURL(/\/freelancer\/bookings$/);

  const summaryResponse = await summaryResponsePromise;
  expect(summaryResponse.status()).toBe(200);

  const summary = await summaryResponse.json();
  expect(summary.success).toBe(true);

  await checkDashboard(page, summary);

  const refreshButton = page.getByRole('button', {
    name: 'Refresh dashboard',
    exact: true
  });

  await expect(refreshButton).toBeEnabled();

  const refreshedResponsePromise = waitForSummary(page);
  await refreshButton.click();

  const refreshedResponse = await refreshedResponsePromise;
  expect(refreshedResponse.status()).toBe(200);

  const refreshedSummary = await refreshedResponse.json();
  expect(refreshedSummary.success).toBe(true);

  await checkDashboard(page, refreshedSummary);
  await expect(refreshButton).toBeEnabled();
});