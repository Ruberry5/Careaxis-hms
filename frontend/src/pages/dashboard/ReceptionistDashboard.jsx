import { useEffect, useState } from "react";
import { apiGet } from "../../utils/apiClient.js";

function ReceptionistDashboard() {
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [todayResult, queueResult] = await Promise.all([
          apiGet("/appointments/today"),
          apiGet("/appointments/queue"),
        ]);
        setTodayAppointments(todayResult.data || []);
        setQueue(queueResult.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) return <div>Loading receptionist dashboard...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div>
      <h2>Receptionist Dashboard</h2>
      <div style={{ display: "flex", gap: "24px" }}>
        <div>
          <h3>Today's Appointments</h3>
          {todayAppointments.map((item) => (
            <div key={item.id}>{item.patient?.firstName} {item.patient?.lastName} - {item.status}</div>
          ))}
        </div>
        <div>
          <h3>Walk-in Queue</h3>
          {queue.map((item) => (
            <div key={item.id}>{item.patient?.firstName} {item.patient?.lastName} - {item.status}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ReceptionistDashboard;
