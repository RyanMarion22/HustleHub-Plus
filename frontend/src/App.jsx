import { Route, Routes } from "react-router";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";

export default function App() {
  return (
    <>
      <Navbar />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />

          <Route
            path="/login"
            element={<h1>Log in — coming soon</h1>}
          />

          <Route
            path="/register"
            element={<h1>Register — coming soon</h1>}
          />

          <Route
            path="*"
            element={<h1>Page not found</h1>}
          />
        </Routes>
      </main>
    </>
  );
}