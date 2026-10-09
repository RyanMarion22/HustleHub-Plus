import { useState } from "react";
import { Link } from "react-router";
import { registerUser } from "../services/authService";

export default function Register() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState([]);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setValidationErrors([]);

    const form = event.currentTarget;
    const values = new FormData(form);
    const password = values.get("password");

    if (new TextEncoder().encode(password).length > 72) {
      setError(
        "Password is too long. Use fewer characters; the limit is 72 bytes."
      );
      return;
    }

    setLoading(true);

    try {
      await registerUser({
        name: values.get("name").trim(),
        email: values.get("email").trim(),
        password,
        role: values.get("role"),
      });

      form.reset();
      setSuccess(true);
    } catch (requestError) {
      setError(requestError.message);
      setValidationErrors(requestError.errors || []);
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <section className="auth-card">
        <h1>Account created</h1>
        <p role="status">
          Your account was registered successfully. You can now log in.
        </p>
        <Link to="/login">Go to login</Link>
      </section>
    );
  }

  return (
    <section className="auth-card">
      <h1>Create an account</h1>
      <p>Join HustleHub+ as a client or freelancer.</p>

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
          <legend className="form-legend">Account details</legend>

          <label htmlFor="register-name">Full name</label>
          <input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            minLength={2}
            maxLength={50}
            required
          />

          <label htmlFor="register-email">Email address</label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
          />

          <label htmlFor="register-password">Password</label>
          <input
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            aria-describedby="password-help"
            required
          />
          <p id="password-help" className="form-help">
            Use at least 8 characters, including an uppercase letter,
            a lowercase letter, a number and a special character.
            Maximum 72 bytes.
          </p>

          <label htmlFor="register-role">Account type</label>
          <select id="register-role" name="role" defaultValue="client">
            <option value="client">Client</option>
            <option value="freelancer">Freelancer</option>
          </select>

          <button type="submit">
            {loading ? "Creating account…" : "Create account"}
          </button>
        </fieldset>
      </form>

      <p>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </section>
  );
}