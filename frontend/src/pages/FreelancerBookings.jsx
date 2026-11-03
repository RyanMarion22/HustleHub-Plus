import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

import {
  getFreelancerBookings,
  getFinancialSummary
} from '../services/bookingService';

import './FreelancerBookings.css';

const money = (value) =>
  new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);

export default function FreelancerBookings() {
  const { session } = useAuth();
  const token = session?.token;

  const [bookings, setBookings] = useState([]);
  const [finance, setFinance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      setLoading(true);
      setError('');
      setFinance(null);
      setBookings([]);

      if (!token) {
        setError('Please log in to view your financial dashboard.');
        setLoading(false);
        return;
      }

      try {
        const [bookingData, financeData] = await Promise.all([
          getFreelancerBookings(token),
          getFinancialSummary(token)
        ]);

        if (!cancelled) {
          setBookings(bookingData.bookings || []);
          setFinance(financeData);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load the dashboard.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [token, refreshCount]);

  const months = finance?.monthlyIncome || [];
  const chartMaximum = Math.max(
    1,
    ...months.map((month) => month.income)
  );

  const cards = finance
    ? [
        {
          label: 'Simulated income',
          value: money(finance.summary.totalIncome)
        },
        {
          label: 'Estimated tax',
          value: money(finance.summary.estimatedTax)
        },
        {
          label: 'Income after estimated tax',
          value: money(finance.summary.incomeAfterEstimatedTax)
        },
        {
          label: 'Included transactions',
          value: finance.summary.transactionCount
        }
      ]
    : [];

  return (
    <section className="booking-page finance-page">
      <div className="finance-heading">
        <div>
          <h1>Bookings & Income</h1>
          <p>Your simulated earnings and income tax estimate.</p>
        </div>

        <button
          type="button"
          className="finance-refresh"
          disabled={loading}
          onClick={() => setRefreshCount((count) => count + 1)}
        >
          {loading ? 'Loading...' : 'Refresh dashboard'}
        </button>
      </div>

      {loading && <p role="status">Loading dashboard...</p>}

      {error && (
        <p className="booking-error" role="alert">
          {error}
        </p>
      )}

      {!loading && finance && (
        <>
          <div className="finance-period">
            <strong>Tax year {finance.taxYear}</strong>
            <span>
              {finance.period.startDate} to {finance.period.endDate}
            </span>
            <span>South African time · ZAR · Simulated payments</span>
          </div>

          <div className="finance-cards">
            {cards.map((card) => (
              <article
                className="finance-card"
                aria-label={card.label}
                key={card.label}
              >
                <h2>{card.label}</h2>
                <p className="finance-value">{card.value}</p>
              </article>
            ))}
          </div>

          <section
            className="finance-panel"
            aria-labelledby="monthly-income-heading"
          >
            <h2 id="monthly-income-heading">Monthly simulated income</h2>

            <p>
              Recorded income for each month of the tax year.
              Zero values are not forecasts.
            </p>

            {finance.summary.transactionCount === 0 && (
              <p>No simulated income has been recorded for this tax year.</p>
            )}

            <div className="finance-chart">
              {months.map((month) => (
                <div className="finance-chart-row" key={month.month}>
                  <span>{month.label}</span>

                  <meter
                    min={0}
                    max={chartMaximum}
                    value={month.income}
                    aria-label={`${month.label} simulated income`}
                    aria-valuetext={money(month.income)}
                  />

                  <strong>{money(month.income)}</strong>
                </div>
              ))}
            </div>

            <p className="finance-caption">
              All bars use the same scale. The largest monthly total is{' '}
              {money(Math.max(0, ...months.map((month) => month.income)))}.
            </p>
          </section>

          <section
            className="finance-panel"
            aria-labelledby="tax-explanation-heading"
          >
            <h2 id="tax-explanation-heading">How this estimate works</h2>

            <dl className="finance-calculation">
              <div>
                <dt>Tax before rebate</dt>
                <dd>{money(finance.tax.taxBeforeRebate)}</dd>
              </div>
              <div>
                <dt>Annual primary rebate</dt>
                <dd>{money(finance.tax.primaryRebate)}</dd>
              </div>
              <div>
                <dt>Estimated tax after rebate</dt>
                <dd>{money(finance.tax.estimatedTax)}</dd>
              </div>
            </dl>

            <p>
              The estimate applies progressive tax brackets and subtracts
              the primary rebate. Tax cannot be less than zero.
            </p>

            <ul>
              {finance.assumptions.map((assumption) => (
                <li key={assumption}>{assumption}</li>
              ))}
            </ul>

            <p className="finance-caption">
              Updated:{' '}
              {new Date(finance.generatedAt).toLocaleString('en-ZA', {
                timeZone: 'Africa/Johannesburg'
              })}
              {' '}SAST
            </p>
          </section>
        </>
      )}

      <h2>Bookings Received</h2>
      <p>
        All received bookings are listed below. The financial summary
        includes only eligible transactions in the displayed tax period.
      </p>

      {!loading && !error && bookings.length === 0 && (
        <p>No clients have booked your gigs yet.</p>
      )}

      <div className="booking-grid">
        {bookings.map((booking) => (
          <article className="booking-card" key={booking._id}>
            <span className="booking-status">{booking.status}</span>

            <h3>{booking.gigTitle}</h3>

            <p>
              <strong>Client:</strong>{' '}
              {booking.client?.name || 'Client'}
            </p>

            <p>
              <strong>Date:</strong>{' '}
              {new Date(booking.createdAt).toLocaleDateString('en-ZA', {
                timeZone: 'Africa/Johannesburg'
              })}
            </p>

            <p>
              <strong>Payment:</strong> Simulated payment completed
            </p>

            <div className="booking-total">
              <span>Income</span>
              <strong>{money(booking.amount)}</strong>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}