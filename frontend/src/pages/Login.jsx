import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { user, signIn, signOut } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState([]);

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setValidationErrors([]);

    const values = new FormData(event.currentTarget);
    const credentials = {
      email: values.get("email").trim(),
      password: values.get("password"),
    };

    setLoading(true);

    try {
      await signIn(credentials);
    } catch (requestError) {
      setError(requestError.message);
      setValidationErrors(requestError.errors || []);
    } finally {
      setLoading(false);
    }
  }

  if (user) {
    return (
      <section className="auth-card">
        <h1>Welcome, {user.name}</h1>

        <p role="status">You are logged in successfully.</p>

        <p>
  <Link to="/profile">View my profile</Link>
</p>

{user.role === "freelancer" && (
  <div style={{ marginTop: "20px" }}>
    <h2>Freelancer Dashboard</h2>

    <p>Manage your services and create new gigs.</p>

    <Link to="/my-gigs" className="gig-button">
      My Gigs
    </Link>

    <Link
      to="/gigs/new"
      className="gig-button"
      style={{ marginLeft: "10px" }}
    >
      + Create Gig
    </Link>
  </div>
)}

        <p>
          <strong>Account type:</strong> {user.role}
        </p>

        <div className="auth-fields">
          <button type="button" onClick={signOut}>
            Log out
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="auth-card">
      <h1>Log in</h1>
      <p>Access your HustleHub+ account.</p>

      {error && (
        <div className="form-error" role="alert">
          <p>{error}</p>

          {validationErrors.length > 0 && (
            <ul>
              {validationErrors.map((item, index) => (
                <li key={`${item.field}-${index}`}>
                  {item.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <fieldset disabled={loading} className="auth-fields">
          <legend className="form-legend">Login details</legend>

          <label htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            maxLength={254}
            required
          />

          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            maxLength={128}
            required
          />

          <button type="submit">
            {loading ? "Logging in…" : "Log in"}
          </button>
        </fieldset>
      </form>

      <p>
        Need an account? <Link to="/register">Register</Link>
      </p>
    </section>
  );
}