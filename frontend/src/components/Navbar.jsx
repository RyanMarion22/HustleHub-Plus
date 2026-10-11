import { NavLink, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
const { user, isAuthenticated, signOut } = useAuth();
const navigate = useNavigate();

function handleLogout() {
signOut();
navigate('/login', { replace: true });
}

return ( <header> <nav aria-label="Main navigation"> <NavLink to="/" end>HustleHub+</NavLink> <NavLink to="/gigs">Browse gigs</NavLink>


    {isAuthenticated && (
      <>
        <NavLink to="/profile">My profile</NavLink>

        {user?.role === "freelancer" && (
  <>
    <NavLink to="/my-gigs">
      My Gigs
    </NavLink>

    <NavLink to="/gigs/new">
      + Create Gig
    </NavLink>
  </>
)}

{user?.role === 'client' && (
  <NavLink to="/my-bookings">
    My Bookings
  </NavLink>
)}

{user?.role === 'freelancer' && (
  <NavLink to="/freelancer/bookings">
    Bookings & Income
  </NavLink>
)}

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
