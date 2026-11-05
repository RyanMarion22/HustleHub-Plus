
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { deleteGig, getMyGigs } from '../services/gigService';

export default function MyGigs() {
  const { token } = useAuth();

  return <MyGigList key={token ?? 'signed-out'} token={token} />;
}

function MyGigList({ token }) {
  const [gigs, setGigs] = useState([]);
  const [error, setError] = useState(
    token ? '' : 'Please log in to view your gigs.'
  );
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(Boolean(token));
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    async function loadGigs() {
      try {
        const result = await getMyGigs(token);

        if (!cancelled) {
          setGigs(result.gigs || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load your gigs.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadGigs();

    return () => {
      cancelled = true;
    };
  }, [token]);

  // Delete a gig after confirmation.
  async function handleDelete(gig) {
    if (!token) {
      setError('Please log in to delete a gig.');
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${gig.title}"?`
    );

    if (!confirmed) return;

    setError('');
    setMessage('');
    setDeletingId(gig._id);

    try {
      await deleteGig(token, gig._id);

      setGigs(current =>
        current.filter(item => item._id !== gig._id)
      );

      setMessage('Gig deleted successfully.');
    } catch (err) {
      setError(err.message || 'Failed to delete the gig.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="gig-page">
      <div className="gig-heading">
        <div>
          <p className="eyebrow">FREELANCER DASHBOARD</p>
          <h1>My gigs</h1>
          <p>Manage your marketplace listings.</p>
        </div>

        <Link className="gig-button" to="/gigs/new">
          + Create gig
        </Link>
      </div>

      {loading && (
        <p role="status">Loading your gigs...</p>
      )}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {message && (
        <p role="status">
          {message}
        </p>
      )}

      {!loading && !error && gigs.length === 0 && (
        <section className="empty-gigs">
          <h2>No listings yet</h2>
          <p>
            Create your first gig to start advertising your services.
          </p>

          <Link className="gig-button" to="/gigs/new">
            Create a gig
          </Link>
        </section>
      )}

      {!loading && gigs.length > 0 && (
        <div className="gig-grid">
          {gigs.map(gig => (
            <article className="gig-card" key={gig._id}>
              <span className="gig-category">
                {gig.category}
              </span>

              <h2>{gig.title}</h2>

              <p className="gig-description">
                {gig.description}
              </p>

              <strong>
                R{' '}
                {Number(gig.price).toLocaleString('en-ZA', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </strong>

              <p>
                Status:{' '}
                <span className={`gig-status ${gig.status}`}>
                  {gig.status}
                </span>
              </p>

              <p>
                Delivery: {gig.deliveryDays} days
              </p>

              <div className="gig-actions">
                <Link
                  className="gig-button"
                  to={`/gigs/${gig._id}/edit`}
                >
                  Edit
                </Link>

                <button
                  type="button"
                  className="gig-delete-button"
                  onClick={() => handleDelete(gig)}
                  disabled={deletingId === gig._id}
                >
                  {deletingId === gig._id
                    ? 'Deleting...'
                    : 'Delete'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}