import { NavLink, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { isAuthenticated, signOut } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    signOut();
    navigate("/login", { replace: true });
  }

  return (
    <header>
      <nav aria-label="Main navigation">
        <NavLink to="/" end>
          HustleHub+
        </NavLink>

        {isAuthenticated ? (
          <>
            <NavLink to="/profile">My profile</NavLink>
            <button
              type="button"
              className="nav-button"
              onClick={handleLogout}
            >
              Log out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}