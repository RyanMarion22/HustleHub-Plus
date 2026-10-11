
import { useEffect, useState } from 'react';
import { useAuth } from "../context/AuthContext";

import {
  getFreelancerBookings,
  getFreelancerIncome,
} from '../services/bookingService';

export default function FreelancerBookings() {
  const { session } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [income, setIncome] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      try {
        const [bookingData, incomeData] = await Promise.all([
          getFreelancerBookings(session.token),
          getFreelancerIncome(session.token),
        ]);

        if (!cancelled) {
          setBookings(bookingData.bookings || []);
          setIncome(incomeData);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    if (session?.token) {
      loadDashboard();
    } else {
      setLoading(false);
    }

    return () => {
      cancelled = true;
    };
  }, [session?.token]);

  return (
    <section className="booking-page">
      <h1>Bookings & Income</h1>
      <p>Track your received bookings and earnings.</p>

      {loading && <p>Loading dashboard...</p>}

      {error && (
        <p className="booking-error" role="alert">
          {error}
        </p>
      )}

      {income && (
        <div className="income-grid">
          <div className="income-card">
            <p>Total Simulated Income</p>
            <h2>
              R {Number(income.totalIncome || 0)
                .toLocaleString('en-ZA')}
            </h2>
          </div>

          <div className="income-card">
            <p>Total Bookings</p>
            <h2>{income.totalBookings || 0}</h2>
          </div>
        </div>
      )}

      <h2>Bookings Received</h2>

      {!loading && !error && bookings.length === 0 && (
        <p>No clients have booked your gigs yet.</p>
      )}

      <div className="booking-grid">
        {bookings.map((booking) => (
          <article className="booking-card" key={booking._id}>
            <span className="booking-status">
              {booking.status}
            </span>

            <h3>{booking.gigTitle}</h3>

            <p>
              <strong>Client:</strong>{' '}
              {booking.client?.name || 'Client'}
            </p>

            <p>
              <strong>Date:</strong>{' '}
              {new Date(booking.createdAt)
                .toLocaleDateString('en-ZA')}
            </p>

            <p>
              <strong>Payment:</strong> Simulated payment
              completed
            </p>

            <div className="booking-total">
              <span>Income</span>
              <strong>
                R {Number(booking.amount)
                  .toLocaleString('en-ZA')}
              </strong>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
