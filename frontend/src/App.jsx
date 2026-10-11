import { Route, Routes } from 'react-router';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import Profile from './pages/Profile';
import ProtectedRoute from './components/ProtectedRoute';
import BookGig from './pages/BookGig';
import MyBookings from './pages/MyBookings';
import FreelancerBookings from './pages/FreelancerBookings';

import GigBrowse from './pages/GigBrowse';
import GigDetails from './pages/GigDetails';
import GigForm from './pages/GigForm';
import MyGigs from './pages/MyGigs';
import { useAuth } from './context/AuthContext';

function FreelancerRoute({ children }) {
const { user } = useAuth();

if (user?.role !== 'freelancer') {
return <p role="alert">Only freelancers can manage gigs.</p>;
}

return children;
}

export default function App() {
return (
<> <Navbar />


  <main>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
<Route
  path="/bookings/new/:id"
  element={<BookGig />}
/>

<Route
  path="/my-bookings"
  element={<MyBookings />}
/>

<Route
  path="/freelancer/bookings"
  element={<FreelancerBookings />}
/>
      <Route path="/gigs" element={<GigBrowse />} />
      <Route path="/gigs/:id" element={<GigDetails />} />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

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

      <Route
        path="*"
        element={<h1>Page not found</h1>}
      />
    </Routes>
  </main>
</>


);
}
