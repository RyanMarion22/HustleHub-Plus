const API_BASE =
  import.meta.env.VITE_API_BASE_URL || '/api';

async function gigRequest(
  path,
  { method = 'GET', token, body } = {}
) {
  const headers = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body:
        body === undefined
          ? undefined
          : JSON.stringify(body),
    });
  } catch (error) {
    console.error('Gig API connection error:', error);

    throw new Error(
      'Could not connect to HustleHub+. Check that the backend is running and the HTTPS proxy is configured correctly.'
    );
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      'The server returned an unexpected response.'
    );
  }

  if (!response.ok) {
    const details = Array.isArray(data.errors)
      ? ` ${data.errors.join(' ')}`
      : '';

    const error = new Error(
      `${data.message || 'The request failed.'}${details}`
    );

    error.status = response.status;

    throw error;
  }

  return data;
}

// PUBLIC: Browse available gigs
export function getGigs({
  search = '',
  category = '',
} = {}) {
  const params = new URLSearchParams();

  if (search.trim()) {
    params.set('search', search.trim());
  }

  if (category) {
    params.set('category', category);
  }

  const query = params.toString();

  return gigRequest(
    `/gigs${query ? `?${query}` : ''}`
  );
}

// PUBLIC: View details of an active gig
export function getGig(id) {
  return gigRequest(
    `/gigs/${encodeURIComponent(id)}`
  );
}

// FREELANCER: View all gigs belonging to the user
export function getMyGigs(token) {
  return gigRequest('/gigs/mine', {
    token,
  });
}

// FREELANCER: View one of their own gigs
// Includes paused gigs for editing
export function getMyGigById(token, id) {
  return gigRequest(
    `/gigs/mine/${encodeURIComponent(id)}`,
    { token }
  );
}

// FREELANCER: Create a new gig
export function createGig(token, gig) {
  return gigRequest('/gigs', {
    method: 'POST',
    token,
    body: gig,
  });
}

// FREELANCER: Update an owned gig
export function updateGig(token, id, gig) {
  return gigRequest(
    `/gigs/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      token,
      body: gig,
    }
  );
}

// FREELANCER: Delete an owned gig
export function deleteGig(token, id) {
  return gigRequest(
    `/gigs/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      token,
    }
  );
}
