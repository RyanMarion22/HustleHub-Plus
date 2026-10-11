import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useAuth } from "../context/AuthContext";
import { getGig } from '../services/gigService';
import { createBooking } from '../services/bookingService';

export default function BookGig() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { session } = useAuth();

  const user = session?.user;
  const token = session?.token;

  const [gig, setGig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadGig() {
      try {
        const data = await getGig(id);

        if (!cancelled) {
          setGig(data.gig);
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

    loadGig();

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleBooking() {
    if (submitting) return;

    setError('');
    setSubmitting(true);

    try {
      await createBooking(token, id);

      navigate('/my-bookings', {
        replace: true,
        state: {
          bookingSuccess: true,
        },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!session) {
    return (
      <section className="gig-page">
        <h1>Sign in to book</h1>
        <p>You need a client account to book a gig.</p>
        <Link to="/login">Log In</Link>
      </section>
    );
  }

  if (user?.role !== 'client') {
    return (
      <section className="gig-page">
        <h1>Booking unavailable</h1>
        <p>Only client accounts can book gigs.</p>
        <Link to="/gigs">Browse Gigs</Link>
      </section>
    );
  }

  if (loading) {
    return <p role="status">Loading gig...</p>;
  }

  if (!gig) {
    return (
      <section className="gig-page">
        <h1>Gig unavailable</h1>
        <p role="alert">{error || 'Gig not found.'}</p>
        <Link to="/gigs">Browse Gigs</Link>
      </section>
    );
  }

  return (
    <section className="booking-page">
      <Link to={`/gigs/${id}`}>← Back to gig</Link>

      <h1>Confirm Your Booking</h1>
      <p>Review your booking before confirming.</p>

      <div className="booking-card">
        <h2>{gig.title}</h2>

        <p>{gig.description}</p>

        <p>
          <strong>Category:</strong> {gig.category}
        </p>

        <p>
          <strong>Delivery:</strong> {gig.deliveryDays} days
        </p>

        <p>
          <strong>Freelancer:</strong>{' '}
          {gig.owner?.name || 'Freelancer'}
        </p>

        <div className="booking-total">
          <span>Total</span>
          <strong>
            R {Number(gig.price).toLocaleString('en-ZA')}
          </strong>
        </div>

        <p className="booking-notice">
          This is a simulated payment. No real money will
          be deducted and no banking details are required.
        </p>

        {error && (
          <p className="booking-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="button"
          className="booking-button"
          disabled={submitting}
          onClick={handleBooking}
        >
          {submitting
            ? 'Confirming Booking...'
            : 'Confirm Booking'}
        </button>
      </div>
    </section>
  );
}
