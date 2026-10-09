import { Link } from "react-router";

export default function Home() {
  return (
    <section>
      <h1>Welcome to HustleHub+</h1>
      <p>
        Connect with clients and freelancers, find opportunities,
        and manage your work.
      </p>

      <div>
        <Link to="/register">Create an account</Link>
        {" | "}
        <Link to="/login">Log in</Link>
      </div>
    </section>
  );
}