import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet } from "../../utils/apiClient.js";

function PatientDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [latestInvoice, setLatestInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const userRaw = localStorage.getItem("hms_user");
        const user = userRaw ? JSON.parse(userRaw) : null;
        const patientId = user?.patientId || user?.id;

        const result = await apiGet(`/patients/${patientId}/appointments`);
        const rows = result.data || [];
        setAppointments(rows);

        const invoices = rows
          .flatMap((item) => item.invoice || [])
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setLatestInvoice(invoices[0] || null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) return <div>Loading your dashboard...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div>
      <h2>Patient Dashboard</h2>
      <h3>Upcoming Appointments</h3>
      {appointments.map((item) => (
        <div key={item.id}>
          <div>Doctor ID: {item.doctorId}</div>
          <div>Time: {new Date(item.scheduledStart).toLocaleString()}</div>
          <div>Status: {item.status}</div>
        </div>
      ))}

      {latestInvoice ? (
        <div>
          <Link to={`/billing/invoices/${latestInvoice.id}`}>View Latest Invoice</Link>
        </div>
      ) : (
        <div>No invoice available yet.</div>
      )}
    </div>
  );
}

export default PatientDashboard;
