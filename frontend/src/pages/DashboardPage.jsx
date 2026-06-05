import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import AdminDashboard from "./dashboard/AdminDashboard.jsx";
import DoctorDashboard from "./dashboard/DoctorDashboard.jsx";
import ReceptionistDashboard from "./dashboard/ReceptionistDashboard.jsx";
import PatientDashboard from "./dashboard/PatientDashboard.jsx";

function DashboardPage() {
  const { role } = useAuth();

  if (role === "ADMIN" || role === "SUPER_ADMIN") return <AdminDashboard />;
  if (role === "DOCTOR") return <DoctorDashboard />;
  if (role === "RECEPTIONIST") return <ReceptionistDashboard />;
  if (role === "PATIENT") return <PatientDashboard />;

  return <Navigate to="/login" replace />;
}

export default DashboardPage;
