import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { apiGet } from "../../utils/apiClient";

const AdminDashboard = () => {
  const { user } = useAuth();
  const [kpis, setKpis] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [inventoryCount, setInventoryCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [kpiResp, apptResp] = await Promise.all([
          apiGet("/reports/dashboard-kpis"),
          apiGet("/appointments") // Filter logic usually happens on backend or here
        ]);
        
        setKpis(kpiResp.data);
        // Only show today's appointments for the dashboard
        const todayStr = new Date().toISOString().split('T')[0];
        const todaysAppts = (apptResp.data || []).filter(a => a.scheduledAt.startsWith(todayStr));
        setAppointments(todaysAppts);
      } catch (err) {
        console.error("Dashboard Sync Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const kpiCards = [
    { label: "Total Patients", value: kpis?.totalPatients || 0, color: "border-blue-500", bg: "bg-blue-50", text: "text-blue-600", to: "/patients" },
    { label: "Appointments Today", value: kpis?.appointmentsToday || 0, color: "border-emerald-500", bg: "bg-emerald-50", text: "text-emerald-600", to: "/appointments" },
    { label: "Monthly Revenue", value: `$${(kpis?.revenueThisMonth || 0).toLocaleString()}`, color: "border-purple-500", bg: "bg-purple-50", text: "text-purple-600", to: "/admin/reports" },
    { label: "Low Stock Alerts", value: kpis?.lowStockAlerts || 0, color: "border-red-500", bg: "bg-red-50", text: "text-red-600", to: "/pharmacy/inventory" },
    { label: "Doctors on Duty", value: kpis?.doctorsOnDuty || 0, color: "border-teal-500", bg: "bg-teal-50", text: "text-teal-600", to: "/doctors" },
  ];

  const statusColors = {
    COMPLETED: "bg-emerald-100 text-emerald-700",
    CONFIRMED: "bg-blue-100 text-blue-700",
    PENDING: "bg-amber-100 text-amber-700",
    CANCELLED: "bg-gray-100 text-gray-700",
  };

  return (
    <div className="space-y-8 p-6 lg:p-10 max-w-7xl mx-auto">
      {/* Header Greeting */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Welcome back, {user?.firstName}</h1>
          <p className="text-slate-500 font-medium mt-1">{today}</p>
        </div>
        <div className="flex space-x-3">
            <Link to="/appointments/new" className="px-5 py-2.5 bg-[#1e3a5f] text-white rounded-xl font-bold shadow-lg shadow-blue-900/20 hover:scale-[1.02] transition-transform text-sm">
                + New Appointment
            </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {kpiCards.map((kpi) => (
          <Link 
            key={kpi.label} 
            to={kpi.to}
            className={`bg-white rounded-[1.5rem] shadow-sm border-l-[6px] ${kpi.color} p-6 transition-all hover:shadow-xl hover:-translate-y-1 block`}
          >
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">{kpi.label}</p>
            <div className="flex items-end justify-between">
              <h3 className="text-2xl font-black text-slate-800">{loading ? "..." : kpi.value}</h3>
              <div className={`w-10 h-10 ${kpi.bg} ${kpi.text} rounded-xl flex items-center justify-center`}>
                <div className="w-5 h-5 border-2 border-current rounded-md opacity-50"></div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Main Insights Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Appointments Panel */}
        <div className="lg:col-span-2 bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-white">
            <h3 className="text-lg font-bold text-slate-800">Operational Queue</h3>
            <Link to="/appointments" className="text-sm font-bold text-blue-500 hover:text-blue-600 transition-colors uppercase tracking-widest text-[10px]">View Full List</Link>
          </div>
          <div className="divide-y divide-slate-50">
            {loading ? (
                <div className="p-20 text-center text-slate-400 font-medium animate-pulse">Syncing clinical queue...</div>
            ) : appointments.length > 0 ? (
                appointments.map((apt) => (
                    <div key={apt.id} className="p-6 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center font-bold group-hover:bg-[#1e3a5f] group-hover:text-white transition-all transform group-hover:rotate-6 shadow-inner">
                                {apt.patient?.firstName?.[0]}{apt.patient?.lastName?.[0]}
                            </div>
                            <div>
                                <div className="font-bold text-slate-800">{apt.patient?.firstName} {apt.patient?.lastName}</div>
                                <div className="text-[11px] text-slate-400 font-bold uppercase tracking-tight">with Dr. {apt.doctor?.lastName}</div>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-sm font-black text-slate-700">
                                {new Date(apt.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                            <span className={`inline-block px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest mt-2 ${statusColors[apt.status] || 'bg-slate-100'}`}>
                                {apt.status}
                            </span>
                        </div>
                    </div>
                ))
            ) : (
                <div className="p-20 text-center">
                    <div className="text-slate-200 text-5xl mb-4">🗓️</div>
                    <div className="text-slate-400 font-medium">No appointments scheduled for today</div>
                </div>
            )}
          </div>
        </div>

        {/* Action Panel */}
        <div className="space-y-8">
            <div className="bg-[#1e3a5f] text-white p-8 rounded-[2rem] shadow-2xl relative overflow-hidden">
                <div className="relative z-10">
                    <h3 className="text-xl font-bold mb-4">Staff Insight</h3>
                    <p className="text-white/60 text-sm leading-relaxed mb-6 font-medium">
                        System health is optimal. There are currently <span className="text-blue-400 font-black">{kpis?.lowStockAlerts || 0}</span> inventory alerts requiring attention.
                    </p>
                    <Link to="/pharmacy/inventory" className="inline-block px-6 py-3 bg-white text-[#1e3a5f] rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-50 transition-colors shadow-lg shadow-black/20">
                        Review Alerts
                    </Link>
                </div>
                <div className="absolute top-[-20%] right-[-20%] w-48 h-48 bg-blue-500/20 rounded-full blur-3xl"></div>
            </div>

            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 mb-6 uppercase tracking-widest">System Quicklinks</h3>
                <div className="space-y-3">
                    <Link to="/admin/invitations" className="flex items-center space-x-3 p-3 rounded-2xl hover:bg-slate-50 transition-all font-bold text-slate-600 hover:text-[#1e3a5f]">
                        <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center">✉️</div>
                        <span className="text-xs">Invite Staff</span>
                    </Link>
                    <Link to="/admin/reports" className="flex items-center space-x-3 p-3 rounded-2xl hover:bg-slate-50 transition-all font-bold text-slate-600 hover:text-[#1e3a5f]">
                        <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center">📊</div>
                        <span className="text-xs">Analytical Reports</span>
                    </Link>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
