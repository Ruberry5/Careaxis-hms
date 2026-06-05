import { useEffect, useState } from "react";
import { apiGet } from "../../utils/apiClient.js";

function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const userRaw = localStorage.getItem("hms_user");
        const user = userRaw ? JSON.parse(userRaw) : null;
        const doctorId = user?.doctorId || user?.id;
        const result = await apiGet(`/appointments/today?doctorId=${doctorId}`);
        setAppointments(result.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) return <div>Loading today's appointments...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div>
      <h2>Doctor Dashboard</h2>
      {appointments.map((item) => (
        <div key={item.id}>
          <div>Patient: {item.patient?.firstName} {item.patient?.lastName}</div>
          <div>Time: {new Date(item.scheduledStart).toLocaleTimeString()}</div>
          <div>Status: {item.status}</div>
        </div>
      ))}
    </div>
  );
}

export default DoctorDashboard;
