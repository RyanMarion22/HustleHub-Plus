
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { getGigs } from '../services/gigService';

const categories = [
  'Web Development',
  'Graphic Design',
  'Writing',
  'Marketing',
  'Video Editing',
  'Programming',
  'Other'
];

export default function GigBrowse() {
  const [gigs, setGigs] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

   

    getGigs({ search, category })
      .then((data) => {
        if (!cancelled) {
          setGigs(data.gigs || []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Failed to load gigs.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [search, category]);

  return (
    <div className="gig-page">
      <div className="gig-heading">
        <div>
          <p className="eyebrow">HUSTLEHUB+ MARKETPLACE</p>
          <h1>Find the right freelancer</h1>
          <p>Discover services from talented freelancers.</p>
        </div>
      </div>

      <div className="gig-filters">
        <label>
          Search gigs
          <input
            type="search"
            value={search}
                        onChange={(e) => {
              setLoading(true);
              setError('');
              setSearch(e.target.value);
            }}
            placeholder="Try web development..."
          />
        </label>

        <label>
          Category
          <select
            value={category}
                       onChange={(e) => {
              setLoading(true);
              setError('');
              setCategory(e.target.value);
            }}
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading && <p role="status">Loading gigs...</p>}

      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && gigs.length === 0 && (
        <p>No gigs found. Try another search or category.</p>
      )}

      <div className="gig-grid">
        {!loading &&
          !error &&
          gigs.map((gig) => (
            <article className="gig-card" key={gig._id}>
              <span className="gig-category">{gig.category}</span>

              <h2>{gig.title}</h2>

              <p className="gig-description">{gig.description}</p>

              <p className="gig-freelancer">
                Freelancer: {gig.owner?.name || 'Freelancer'}
              </p>

              <div className="gig-card-footer">
                <div>
                  <span className="muted">Starting at</span>
                  <strong>
                    R {Number(gig.price).toLocaleString('en-ZA')}
                  </strong>
                </div>

                <Link
                  className="gig-button"
                  to={`/gigs/${gig._id}`}
                >
                  View details
                </Link>
              </div>
            </article>
          ))}
      </div>
    </div>
  );
}

