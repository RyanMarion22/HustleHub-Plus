import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getProfile } from "../services/authService";

export default function Profile() {
  const { token, signOut } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sessionExpired, setSessionExpired] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      setLoading(true);
      setError("");
      setProfile(null);
      setSessionExpired(false);

      try {
        const result = await getProfile(token);

        if (!result.user) {
          throw new Error("Your profile could not be loaded.");
        }

        if (active) {
          setProfile(result.user);
        }
      } catch (requestError) {
        if (active) {
          const expired = requestError.status === 401;

          setSessionExpired(expired);
          setError(
            expired
              ? "Your session has expired or is invalid. Please log in again."
              : requestError.message
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [token, attempt]);

  return (
    <section className="auth-card">
      <h1>My profile</h1>

      {loading && <p role="status">Loading your profile…</p>}

      {error && (
        <>
          <div className="form-error" role="alert">
            <p>{error}</p>
          </div>

          <div className="auth-fields">
            {sessionExpired ? (
              <button type="button" onClick={signOut}>
                Return to login
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAttempt((value) => value + 1)}
              >
                Try again
              </button>
            )}
          </div>
        </>
      )}

      {!loading && profile && (
        <dl>
          <dt><strong>Name</strong></dt>
          <dd>{profile.name}</dd>

          <dt><strong>Email</strong></dt>
          <dd>{profile.email}</dd>

          <dt><strong>Account type</strong></dt>
          <dd>{profile.role}</dd>
        </dl>
      )}
    </section>
  );
}