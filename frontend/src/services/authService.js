async function authRequest(path, { method = "GET", body, token } = {}) {
  const headers = {
    Accept: "application/json",
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`/api/auth${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error(
      "Unable to connect. Check your connection and try again."
    );
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      "The server returned an unexpected response. Please try again."
    );
  }

  if (!response.ok) {
    const error = new Error(data.message || "The request failed.");
    error.status = response.status;
    error.errors = Array.isArray(data.errors) ? data.errors : [];
    throw error;
  }

  return data;
}

export function registerUser({ name, email, password, role }) {
  return authRequest("/register", {
    method: "POST",
    body: { name, email, password, role },
  });
}

export function loginUser({ email, password }) {
  return authRequest("/login", {
    method: "POST",
    body: { email, password },
  });
}

export function getProfile(token) {
  return authRequest("/profile", { token });
}