import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { getGig } from '../services/gigService';
import { useAuth } from "../context/AuthContext";

export default function GigDetails() {
const { id } = useParams();
const [gig, setGig] = useState(null);
const [error, setError] = useState('');
const [loading, setLoading] = useState(true);
const { session } = useAuth();
const user = session?.user;

useEffect(() => {
let cancelled = false;


getGig(id)
  .then(data => {
    if (!cancelled) setGig(data.gig);
  })
  .catch(err => {
    if (!cancelled) setError(err.message);
  })
  .finally(() => {
    if (!cancelled) setLoading(false);
  });

return () => {
  cancelled = true;
};


}, [id]);

if (loading) return <p role="status">Loading gig details...</p>;

if (error) {
return ( <section> <h1>Gig unavailable</h1> <p role="alert">{error}</p> <Link to="/gigs">Back to marketplace</Link> </section>
);
}

if (!gig) return <p>Gig not found.</p>;

return ( <article className="gig-details"> <Link to="/gigs">← Back to gigs</Link> <p className="eyebrow">{gig.category}</p> <h1>{gig.title}</h1> <p className="gig-freelancer">
Offered by {gig.owner?.name || 'Freelancer'} </p>


  <div className="gig-price-panel">
    <span>Service price</span>
    <strong>R {Number(gig.price).toLocaleString('en-ZA')}</strong>
    <span>{gig.deliveryDays} day delivery</span>
  </div>

  <h2>About this service</h2>
  <p className="gig-long-description">{gig.description}</p>

  <p className="muted">
    Created {new Date(gig.createdAt).toLocaleDateString('en-ZA')}
  </p>

  <Link className="gig-button" to={`/bookings/new/${gig._id}`}>
    Continue to booking
  </Link>
{gig.status !== 'paused' && (
  <>
    {user?.role === 'client' ? (
      <Link
        to={`/bookings/new/${gig._id}`}
        className="booking-button"
      >
        Book This Gig
      </Link>
    ) : !session ? (
      <Link to="/login" className="booking-button">
        Log In to Book
      </Link>
    ) : null}
  </>
)}

</article>


);
}
