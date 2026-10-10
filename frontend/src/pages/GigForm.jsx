
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useAuth } from '../context/AuthContext';
import {
  createGig,
  getMyGigById,
  updateGig
} from '../services/gigService';

const categories = [
'Web Development',
'Graphic Design',
'Writing',
'Marketing',
'Video Editing',
'Programming',
'Other'
];

const emptyGig = {
title: '',
description: '',
category: 'Web Development',
price: '',
deliveryDays: '3',
status: 'active'
};

export default function GigForm() {
const { id } = useParams();
const editing = Boolean(id);
const navigate = useNavigate();
const { token } = useAuth();

const [form, setForm] = useState(emptyGig);
const [loading, setLoading] = useState(editing);
const [saving, setSaving] = useState(false);
const [error, setError] = useState('');


useEffect(() => {
  if (!editing || !token) {
    if (editing && !token) {
      setError('You must be logged in to edit a gig.');
      setLoading(false);
    }
    return;
  }

  let cancelled = false;

  getMyGigById(token, id)
    .then(({ gig }) => {
      if (!cancelled) {
        setForm({
          title: gig.title,
          description: gig.description,
          category: gig.category,
          price: String(gig.price),
          deliveryDays: String(gig.deliveryDays),
          status: gig.status
        });
      }
    })
    .catch(err => {
      if (!cancelled) {
        setError(err.message);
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
}, [editing, id, token]);

function handleChange(event) {
const { name, value } = event.target;
setForm(current => ({ ...current, [name]: value }));
}

async function handleSubmit(event) {
event.preventDefault();
setError('');


const price = Number(form.price);
const deliveryDays = Number(form.deliveryDays);

if (!Number.isFinite(price) || price < 1 || price > 1000000) {
  setError('Enter a price between R1 and R1,000,000.');
  return;
}

if (!Number.isInteger(deliveryDays) ||
    deliveryDays < 1 || deliveryDays > 365) {
  setError('Delivery must be between 1 and 365 days.');
  return;
}

const payload = {
  title: form.title,
  description: form.description,
  category: form.category,
  price,
  deliveryDays,
  ...(editing && { status: form.status })
};

setSaving(true);

try {
  if (editing) {
    await updateGig(token, id, payload);
  } else {
    await createGig(token, payload);
  }

  navigate('/my-gigs');
} catch (err) {
  setError(err.message);
} finally {
  setSaving(false);
}


}

if (loading) return <p role="status">Loading gig...</p>;

return ( <section className="gig-form-panel"> <Link to="/my-gigs">← Back to my gigs</Link>


  <p className="eyebrow">FREELANCER SERVICES</p>
  <h1>{editing ? 'Edit your gig' : 'Create a gig'}</h1>
  <p>Describe your service clearly so clients know what to expect.</p>

  {error && <div className="form-error" role="alert">{error}</div>}

  <form onSubmit={handleSubmit} className="gig-form">
    <label>
      Gig title
      <input
        name="title"
        value={form.title}
        onChange={handleChange}
        minLength={5}
        maxLength={100}
        required
        placeholder="e.g. Responsive business website"
      />
    </label>

    <label>
      Description
      <textarea
        name="description"
        value={form.description}
        onChange={handleChange}
        minLength={20}
        maxLength={2000}
        required
        rows={6}
        placeholder="Explain what the client receives..."
      />
    </label>

    <label>
      Category
      <select
        name="category"
        value={form.category}
        onChange={handleChange}
        required
      >
        {categories.map(category => (
          <option key={category} value={category}>{category}</option>
        ))}
      </select>
    </label>

    <label>
      Price (ZAR)
      <input
        name="price"
        type="number"
        min="1"
        max="1000000"
        step="0.01"
        value={form.price}
        onChange={handleChange}
        required
      />
    </label>

    <label>
      Delivery time (days)
      <input
        name="deliveryDays"
        type="number"
        min="1"
        max="365"
        step="1"
        value={form.deliveryDays}
        onChange={handleChange}
        required
      />
    </label>

    {editing && (
      <label>
        Listing status
        <select
          name="status"
          value={form.status}
          onChange={handleChange}
        >
          <option value="active">Active</option>
          <option value="paused">Paused</option>
        </select>
      </label>
    )}

    <button type="submit" disabled={saving}>
      {saving
        ? 'Saving...'
        : editing ? 'Save changes' : 'Publish gig'}
    </button>
  </form>
</section>


);
}
