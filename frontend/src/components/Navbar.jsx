import { NavLink } from "react-router";

export default function Navbar() {
  return (
    <header>
      <nav aria-label="Main navigation">
        <NavLink to="/" end>
          HustleHub+
        </NavLink>
       
        <NavLink to="/login">Log in</NavLink>
   
        <NavLink to="/register">Register</NavLink>
      </nav>
    </header>
  );
}