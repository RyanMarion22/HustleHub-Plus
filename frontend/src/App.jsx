
import { Route, Routes } from 'react-router';

import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import Profile from './pages/Profile';

import GigBrowse from './pages/GigBrowse';
import GigDetails from './pages/GigDetails';
import GigForm from './pages/GigForm';
import MyGigs from './pages/MyGigs';

import BookGig from './pages/BookGig';
import MyBookings from './pages/MyBookings';
import FreelancerBookings from './pages/FreelancerBookings';

import { useAuth } from './context/AuthContext';

// Restrict freelancer-only pages.
function FreelancerRoute({ children }) {
  const { user } = useAuth();

  if (user?.role !== 'freelancer') {
    return (
      <p role="alert">
        Only freelancers can access this page.
      </p>
    );
  }

  return children;
}

// Restrict client-only pages.
function ClientRoute({ children }) {
  const { user } = useAuth();

  if (user?.role !== 'client') {
    return (
      <p role="alert">
        Only clients can access this page.
      </p>
    );
  }

  return children;
}

export default function App() {
  return (
    <>
      <Navbar />

      <main>
        <Routes>
          {/* PUBLIC PAGES */}

          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/gigs" element={<GigBrowse />} />
          <Route path="/gigs/:id" element={<GigDetails />} />

          {/* AUTHENTICATED PROFILE */}

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* CLIENT BOOKINGS */}

          <Route
            path="/bookings/new/:id"
            element={
              <ProtectedRoute>
                <ClientRoute>
                  <BookGig />
                </ClientRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute>
                <ClientRoute>
                  <MyBookings />
                </ClientRoute>
              </ProtectedRoute>
            }
          />

          {/* FREELANCER BOOKINGS */}

          <Route
            path="/freelancer/bookings"
            element={
              <ProtectedRoute>
                <FreelancerRoute>
                  <FreelancerBookings />
                </FreelancerRoute>
              </ProtectedRoute>
            }
          />

          {/* FREELANCER GIG MANAGEMENT */}

          <Route
            path="/my-gigs"
            element={
              <ProtectedRoute>
                <FreelancerRoute>
                  <MyGigs />
                </FreelancerRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/gigs/new"
            element={
              <ProtectedRoute>
                <FreelancerRoute>
                  <GigForm />
                </FreelancerRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/gigs/:id/edit"
            element={
              <ProtectedRoute>
                <FreelancerRoute>
                  <GigForm />
                </FreelancerRoute>
              </ProtectedRoute>
            }
          />

          {/* NOT FOUND */}

          <Route
            path="*"
            element={<h1>Page not found</h1>}
          />
        </Routes>
      </main>
    </>
  );
}
