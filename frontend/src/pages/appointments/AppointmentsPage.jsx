import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import RoleGuard from "../../components/auth/RoleGuard";
import { apiGet } from "../../utils/apiClient";
const AppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await apiGet("/appointments");
        setAppointments(res.data || []);
      } catch (err) {
        console.error("Failed to load appointments", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, []);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((apt) => {
      const matchesStatus = statusFilter === "ALL" || apt.status === statusFilter;
      const search = searchTerm.toLowerCase();
      const matchesSearch =
        apt.patient?.firstName?.toLowerCase().includes(search) ||
        apt.patient?.lastName?.toLowerCase().includes(search) ||
        apt.doctor?.lastName?.toLowerCase().includes(search);
      return matchesStatus && matchesSearch;
    });
  }, [statusFilter, searchTerm]);

  const statusConfig = {
    COMPLETED: { bg: "bg-emerald-100 text-emerald-700", border: "border-emerald-500", dot: "bg-emerald-500" },
    CONFIRMED: { bg: "bg-blue-100 text-blue-700", border: "border-blue-500", dot: "bg-blue-500" },
    PENDING: { bg: "bg-amber-100 text-amber-700", border: "border-amber-500", dot: "bg-amber-500" },
    CANCELLED: { bg: "bg-gray-100 text-gray-700", border: "border-gray-500", dot: "bg-gray-500" },
    NO_SHOW: { bg: "bg-red-100 text-red-700", border: "border-red-500", dot: "bg-red-500" },
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }) + " at " + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Appointment Pipeline</h1>
          <p className="text-slate-500 text-sm">Schedule and monitor patient consultations</p>
        </div>
        <RoleGuard allowedRoles={["ADMIN", "RECEPTIONIST"]}>
          <Link to="/appointments/new" className="bg-[#1e3a5f] hover:bg-[#152943] text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-blue-900/10 flex items-center space-x-2">
            <span className="text-xl leading-none">+</span>
            <span>Book Appointment</span>
          </Link>
        </RoleGuard>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
           <input
            type="text"
            className="block w-full pl-4 pr-3 py-2.5 border border-slate-200 rounded-lg focus:ring-[#1e3a5f] focus:border-[#1e3a5f] text-sm bg-slate-50/50"
            placeholder="Search by patient or doctor name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="w-full md:w-60">
          <select
            className="block w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-[#1e3a5f] focus:border-[#1e3a5f] text-sm bg-slate-50/50 font-medium text-slate-700"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="NO_SHOW">No Show</option>
          </select>
        </div>
      </div>

      {/* Appointment Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {filteredAppointments.length > 0 ? (
          filteredAppointments.map((apt) => (
            <div
              key={apt.id}
              className={`bg-white border-l-4 ${statusConfig[apt.status].border} rounded-xl shadow-sm hover:shadow-md transition-all p-6 relative group`}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 font-bold group-hover:bg-[#1e3a5f] group-hover:text-white transition-colors">
                    {apt.patient.firstName[0]}{apt.patient.lastName[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-lg group-hover:text-[#1e3a5f] transition-colors">
                      {apt.patient?.firstName} {apt.patient?.lastName}
                    </h3>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-tighter">
                      Dr. {apt.doctor?.firstName} {apt.doctor?.lastName} • <span className="text-[#1e3a5f]/70">{apt.doctor?.specialization}</span>
                    </p>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase ${statusConfig[apt.status].bg}`}>
                  {apt.status.replace("_", " ")}
                </span>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-50">
                <div className="flex items-center text-sm text-slate-600 font-medium">
                  <div className={`w-2 h-2 rounded-full ${statusConfig[apt.status]?.dot || 'bg-gray-500'} mr-3`}></div>
                  {formatDate(apt.scheduledStart || apt.scheduledAt)}
                </div>
                <div className="flex items-center text-xs text-slate-400 font-medium ml-5">
                   Duration: {apt.durationMinutes} minutes
                </div>
                {apt.reason && (
                  <div className="bg-slate-50 rounded-lg p-3 mt-2">
                    <p className="text-xs text-slate-500 italic">
                      <span className="font-bold uppercase text-[9px] not-italic text-slate-400 block mb-1">Reason for visit:</span>
                      "{apt.reason}"
                    </p>
                  </div>
                )}
              </div>

              <div className="absolute bottom-4 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                <Link to={`/patients/${apt.patientId}`} className="text-[11px] font-bold text-[#1e3a5f] hover:underline uppercase tracking-wider">Manage Patient &rarr;</Link>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center bg-white rounded-2xl border-2 border-dashed border-slate-100">
            <p className="text-slate-400 font-medium">No appointments found matching your criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AppointmentsPage;
