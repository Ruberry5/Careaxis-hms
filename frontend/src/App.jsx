import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/layout/Layout.jsx";
import ProtectedRoute from "./components/auth/ProtectedRoute.jsx";
import LoginPage from "./pages/auth/LoginPage.jsx";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage.jsx";
import AcceptInvitePage from "./pages/auth/AcceptInvitePage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import PatientsPage from "./pages/patients/PatientsPage.jsx";
import NewPatientPage from "./pages/patients/NewPatientPage.jsx";
import PatientDetailsPage from "./pages/patients/PatientDetailsPage.jsx";
import DoctorsPage from "./pages/doctors/DoctorsPage.jsx";
import DoctorDetailsPage from "./pages/doctors/DoctorDetailsPage.jsx";
import AppointmentsPage from "./pages/appointments/AppointmentsPage.jsx";
import NewAppointmentPage from "./pages/appointments/NewAppointmentPage.jsx";
import InvoicesPage from "./pages/billing/InvoicesPage.jsx";
import InvoiceDetailsPage from "./pages/billing/InvoiceDetailsPage.jsx";
import InventoryPage from "./pages/pharmacy/InventoryPage.jsx";
import DispensePage from "./pages/pharmacy/DispensePage.jsx";
import AdminUsersPage from "./pages/admin/AdminUsersPage.jsx";
import InvitationsPage from "./pages/admin/InvitationsPage.jsx";
import ReportsPage from "./pages/admin/ReportsPage.jsx";
import AuditLogsPage from "./pages/admin/AuditLogsPage.jsx";
import BedManagementPage from "./pages/beds/BedManagementPage.jsx";
import LabManagementPage from "./pages/lab/LabManagementPage.jsx";
import TelemedicinePage from "./pages/telemedicine/TelemedicinePage.jsx";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/accept-invite/:token" element={<AcceptInvitePage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />

        <Route
          path="/patients"
          element={<ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN", "DOCTOR", "RECEPTIONIST"]}><PatientsPage /></ProtectedRoute>}
        />
        <Route
          path="/patients/new"
          element={<ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN", "RECEPTIONIST"]}><NewPatientPage /></ProtectedRoute>}
        />
        <Route
          path="/patients/:id"
          element={<ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN", "DOCTOR", "RECEPTIONIST", "PATIENT"]}><PatientDetailsPage /></ProtectedRoute>}
        />

        <Route
          path="/doctors"
          element={<ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN", "RECEPTIONIST"]}><DoctorsPage /></ProtectedRoute>}
        />
        <Route
          path="/doctors/:id"
          element={<ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN", "RECEPTIONIST", "DOCTOR"]}><DoctorDetailsPage /></ProtectedRoute>}
        />

        <Route
          path="/appointments"
          element={<ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN", "DOCTOR", "RECEPTIONIST", "PATIENT"]}><AppointmentsPage /></ProtectedRoute>}
        />
        <Route
          path="/appointments/new"
          element={<ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN", "RECEPTIONIST"]}><NewAppointmentPage /></ProtectedRoute>}
        />

        <Route
          path="/billing/invoices"
          element={<ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN", "RECEPTIONIST"]}><InvoicesPage /></ProtectedRoute>}
        />
        <Route
          path="/billing/invoices/:id"
          element={<ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN", "RECEPTIONIST", "PATIENT"]}><InvoiceDetailsPage /></ProtectedRoute>}
        />

        <Route
          path="/pharmacy/inventory"
          element={<ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN", "PHARMACIST"]}><InventoryPage /></ProtectedRoute>}
        />
        <Route
          path="/pharmacy/dispense"
          element={<ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN", "PHARMACIST"]}><DispensePage /></ProtectedRoute>}
        />

        <Route
          path="/admin/users"
          element={<ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN"]}><AdminUsersPage /></ProtectedRoute>}
        />
        <Route
          path="/admin/invitations"
          element={<ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN"]}><InvitationsPage /></ProtectedRoute>}
        />
        <Route
          path="/admin/reports"
          element={<ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN"]}><ReportsPage /></ProtectedRoute>}
        />
        <Route
          path="/admin/audit-logs"
          element={<ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN"]}><AuditLogsPage /></ProtectedRoute>}
        />
        <Route path="/beds" element={<ProtectedRoute allowedRoles={["ADMIN", "SUPER_ADMIN", "RECEPTIONIST", "DOCTOR"]}><BedManagementPage /></ProtectedRoute>} />
        <Route path="/lab" element={<ProtectedRoute allowedRoles={["SUPER_ADMIN", "ADMIN", "DOCTOR", "RECEPTIONIST", "PHARMACIST"]}><LabManagementPage /></ProtectedRoute>} />
        <Route path="/telemedicine" element={<ProtectedRoute allowedRoles={["SUPER_ADMIN", "ADMIN", "DOCTOR", "RECEPTIONIST", "PATIENT"]}><TelemedicinePage /></ProtectedRoute>} />
      </Route>

      <Route
        path="*"
        element={
          <ProtectedRoute>
            <Navigate to="/dashboard" replace />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
