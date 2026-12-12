import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import NotFound from './pages/NotFound.jsx';
import Profile from './pages/Profile.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import BookAppointment from './pages/appointments/BookAppointment.jsx';
import MyAppointments from './pages/appointments/MyAppointments.jsx';
import NewIssue from './pages/issues/NewIssue.jsx';
import MyIssues from './pages/issues/MyIssues.jsx';
import IssuesMap from './pages/issues/IssuesMap.jsx';
import IssueDetails from './pages/issues/IssueDetails.jsx';
import OfficerAppointments from './pages/appointments/OfficerAppointments.jsx';
import OfficerIssues from './pages/issues/OfficerIssues.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import AdminStations from './pages/admin/AdminStations.jsx';
import AdminCategories from './pages/admin/AdminCategories.jsx';
import OfficerCertificateRequests from './pages/certificates/OfficerCertificateRequests.jsx';
import NewCertificateRequest from './pages/certificates/NewCertificateRequest.jsx';
import MyCertificateRequests from './pages/certificates/MyCertificateRequests.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="prijava" element={<Login />} />
        <Route path="registracija" element={<Register />} />
        <Route path="mapa" element={<IssuesMap />} />

        <Route element={<ProtectedRoute />}>
          <Route path="profil" element={<Profile />} />
          <Route path="prijave/:id" element={<IssueDetails />} />
        </Route>

        <Route element={<ProtectedRoute roles={['CITIZEN']} />}>
          <Route path="termini" element={<MyAppointments />} />
          <Route path="termini/novi" element={<BookAppointment />} />
          <Route path="izvodi" element={<MyCertificateRequests />} />
          <Route path="izvodi/novi" element={<NewCertificateRequest />} />
          <Route path="prijave" element={<MyIssues />} />
          <Route path="prijave/nova" element={<NewIssue />} />
        </Route>

        <Route element={<ProtectedRoute roles={['OFFICER', 'ADMIN']} />}>
          <Route path="sluzbenik/termini" element={<OfficerAppointments />} />
          <Route path="sluzbenik/izvodi" element={<OfficerCertificateRequests />} />
          <Route path="sluzbenik/prijave" element={<OfficerIssues />} />
        </Route>

        <Route element={<ProtectedRoute roles={['ADMIN']} />}>
          <Route path="admin" element={<AdminDashboard />} />
          <Route path="admin/korisnici" element={<AdminUsers />} />
          <Route path="admin/uprave" element={<AdminStations />} />
          <Route path="admin/kategorije" element={<AdminCategories />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
