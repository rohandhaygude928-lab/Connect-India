import { Navigate, Route, Routes } from 'react-router-dom';
import { getDashboardPath, isAdminAccount, useAuth } from './context/auth.js';
import { RequireAuth, RequireContributorAccess, RequireRole } from './components/RouteGuards.jsx';
import MainLayout from './layouts/MainLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import NGOLayout from './layouts/NGOLayout.jsx';
import Landing from './pages/Landing.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import RequestHelp from './pages/RequestHelp.jsx';
import NGOCoordination from './pages/NGOCoordination.jsx';
import NGODashboard from './pages/NGODashboard.jsx';
import NGORequests from './pages/NGORequests.jsx';
import Donate from './pages/Donate.jsx';
import Volunteer from './pages/Volunteer.jsx';
import LiveMap from './pages/LiveMap.jsx';
import RequestStatus from './pages/RequestStatus.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Organizations from './pages/Organizations.jsx';
import Contact from './pages/Contact.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Profile from './pages/Profile.jsx';
import UserDashboard from './pages/UserDashboard.jsx';
import AdminRequests from './pages/AdminRequests.jsx';
import AdminOrganizations from './pages/AdminOrganizations.jsx';
import AdminVolunteers from './pages/AdminVolunteers.jsx';
import AdminNotifications from './pages/AdminNotifications.jsx';
import AdminReports from './pages/AdminReports.jsx';
import AdminSettings from './pages/AdminSettings.jsx';
import VolunteerDashboard from './pages/VolunteerDashboard.jsx';
import AdminUsers from './pages/AdminUsers.jsx';

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="auth-loading" role="status">Checking your CONNECT INDIA session...</div>;

  const isAdmin = isAdminAccount(user);
  const dashboardPath = isAdmin ? '/admin' : getDashboardPath(user);

  return (
    <>
      <div className="app-aura-border" aria-hidden="true">
        <span className="app-aura-edge app-aura-edge-top" />
        <span className="app-aura-edge app-aura-edge-right" />
        <span className="app-aura-edge app-aura-edge-bottom" />
        <span className="app-aura-edge app-aura-edge-left" />
      </div>
    <Routes>
      <Route path="/" element={user ? <Navigate to={dashboardPath} replace /> : <Landing />} />
      <Route path="/login" element={user ? <Navigate to={isAdmin ? '/admin' : dashboardPath} replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to={dashboardPath} replace /> : <Register />} />
      <Route element={<RequireAuth />}>
        <Route element={<MainLayout />}>
          <Route path="/home" element={isAdmin ? <Navigate to="/admin" replace /> : <Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/map" element={isAdmin ? <Navigate to="/admin/map" replace /> : <LiveMap />} />
          <Route path="/track" element={isAdmin ? <Navigate to="/admin/requests" replace /> : <RequestStatus />} />
          <Route path="/organizations" element={isAdmin ? <Navigate to="/admin/organizations" replace /> : <Organizations />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
        <Route element={<RequireContributorAccess />}>
          <Route element={<MainLayout />}>
            <Route path="/request-help" element={<RequestHelp />} />
            <Route path="/donate" element={<Donate />} />
          </Route>
        </Route>
        <Route element={<RequireRole role="User" />}>
          <Route path="/user" element={<MainLayout />}>
            <Route index element={<UserDashboard />} />
          </Route>
          <Route path="/volunteer" element={<MainLayout />}>
            <Route index element={<Volunteer />} />
          </Route>
        </Route>
        <Route element={<RequireRole role="Admin" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="requests" element={<AdminRequests />} />
            <Route path="coordination" element={<Navigate to="/ngo-coordination" replace />} />
            <Route path="organizations" element={<AdminOrganizations />} />
            <Route path="volunteers" element={<AdminVolunteers />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="map" element={<LiveMap />} />
            <Route path="notifications" element={<AdminNotifications />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
          <Route path="/ngo-coordination" element={<AdminLayout />}>
            <Route index element={<NGOCoordination />} />
          </Route>
        </Route>
        <Route element={<RequireRole role="NGO" />}>
          <Route path="/ngo/pending" element={<Navigate to="/ngo" replace />} />
          <Route path="/ngo" element={<NGOLayout />}>
            <Route index element={<NGODashboard />} />
            <Route path="requests" element={<NGORequests />} />
            <Route path="profile" element={<Profile />} />
            <Route path="reports" element={<NGODashboard />} />
          </Route>
        </Route>
        <Route element={<RequireRole role="Volunteer" />}>
          <Route path="/volunteer/dashboard" element={<MainLayout />}>
            <Route index element={<VolunteerDashboard />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to={dashboardPath} replace />} />
      </Route>
    </Routes>
    </>
  );
}
