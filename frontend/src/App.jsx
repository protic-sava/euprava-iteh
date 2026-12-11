import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import NotFound from './pages/NotFound.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import BookAppointment from './pages/appointments/BookAppointment.jsx';
import MyAppointments from './pages/appointments/MyAppointments.jsx';
import NewIssue from './pages/issues/NewIssue.jsx';
import MyIssues from './pages/issues/MyIssues.jsx';
import IssuesMap from './pages/issues/IssuesMap.jsx';
import IssueDetails from './pages/issues/IssueDetails.jsx';
import OfficerAppointments from './pages/appointments/OfficerAppointments.jsx';
import OfficerIssues from './pages/issues/OfficerIssues.jsx';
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

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
