
import { NavLink, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, isAuthenticated, signOut } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    signOut();
    navigate("/login", { replace: true });
  }

  const isClient = isAuthenticated && user?.role === "client";
  const isFreelancer =
    isAuthenticated && user?.role === "freelancer";

  return (
    <header>
      <nav aria-label="Main navigation">
        <NavLink to="/" end>
          HustleHub+
        </NavLink>

        {/* Only clients can browse gigs */}
        {isClient && (
          <>
            <NavLink to="/gigs">Browse Gigs</NavLink>
            <NavLink to="/my-bookings">My Bookings</NavLink>
          </>
        )}

        {/* Only freelancers see freelancer features */}
        {isFreelancer && (
          <>
            <NavLink to="/my-gigs">My Gigs</NavLink>
            <NavLink to="/gigs/new">+ Create Gig</NavLink>
            <NavLink to="/freelancer/bookings">
              Bookings & Income
            </NavLink>
          </>
        )}

        {isAuthenticated && (
          <>
            <NavLink to="/profile">My Profile</NavLink>

            <button
              type="button"
              className="nav-button"
              onClick={handleLogout}
            >
              Log out
            </button>
          </>
        )}

        {!isAuthenticated && (
          <>
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
