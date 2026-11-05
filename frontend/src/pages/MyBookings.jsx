
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useAuth } from "../context/AuthContext";
import { getMyBookings } from '../services/bookingService';

export default function MyBookings() {
  const { session } = useAuth();
  const token = session?.token;

  return <BookingList key={token ?? 'signed-out'} token={token} />;
}

function BookingList({ token }) {
  const location = useLocation();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    async function loadBookings() {
      try {
        const data = await getMyBookings(token);

        if (!cancelled) {
          setBookings(data.bookings || []);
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

    loadBookings();

    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <section className="booking-page">
      <h1>My Bookings</h1>
      <p>View the services you have booked.</p>

      {location.state?.bookingSuccess && (
        <div className="booking-success" role="status">
          Your booking has been confirmed and a simulated
          transaction has been recorded.
        </div>
      )}

      {loading && <p>Loading bookings...</p>}

      {error && (
        <p className="booking-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && bookings.length === 0 && (
        <div className="booking-card">
          <p>You have not booked any gigs yet.</p>
          <Link to="/gigs">Browse Available Gigs</Link>
        </div>
      )}

      <div className="booking-grid">
        {bookings.map((booking) => (
          <article className="booking-card" key={booking._id}>
            <span className="booking-status">
              {booking.status}
            </span>

            <h2>{booking.gigTitle}</h2>

            <p>
              <strong>Freelancer:</strong>{' '}
              {booking.freelancer?.name || 'Freelancer'}
            </p>

            <p>
              <strong>Booking date:</strong>{' '}
              {new Date(booking.createdAt)
                .toLocaleDateString('en-ZA')}
            </p>

            <p>
              <strong>Payment:</strong> Simulated payment
              completed
            </p>

            <div className="booking-total">
              <span>Amount</span>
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
