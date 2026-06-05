import { useState, useEffect } from "react";
import { apiGet } from "../../utils/apiClient";

const ReportsPage = () => {
  const [revenueData, setRevenueData] = useState([]);
  const [kpis, setKpis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReportData = async () => {
      try {
        const [revenueResp, kpiResp] = await Promise.all([
          apiGet("/reports/revenue-by-month"),
          apiGet("/reports/dashboard-kpis")
        ]);
        setRevenueData(revenueResp.data);
        setKpis(kpiResp.data);
      } catch (err) {
        console.error("Failed to fetch reports:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReportData();
  }, []);

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-800 tracking-tight">System Analytics</h1>
        <p className="text-slate-500 mt-1">Real-time reports on revenue, patients, and operational performance.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {[
          { label: "Total Patients", value: kpis?.totalPatients, icon: "👤", color: "blue" },
          { label: "Appointments Today", value: kpis?.appointmentsToday, icon: "📅", color: "emerald" },
          { label: "Revenue (Month)", value: `$${kpis?.revenueThisMonth}`, icon: "💰", color: "amber" },
          { label: "Low Stock Items", value: kpis?.lowStockAlerts, icon: "⚠️", color: "rose" }
        ].map((kpi, i) => (
          <div key={i} className="bg-white border border-slate-100 p-6 rounded-[2rem] shadow-sm hover:shadow-md transition-all duration-300">
            <div className={`w-12 h-12 rounded-2xl bg-${kpi.color}-50 text-${kpi.color}-500 flex items-center justify-center text-xl mb-4`}>
              {kpi.icon}
            </div>
            <div className="text-2xl font-black text-slate-800">{kpi.value}</div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">{kpi.label}</div>
          </div>
        ))}
      </div>

      {/* Main Charts Mockup (since we don't have a chart library installed, we'll use a premium visual) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-lg font-bold text-slate-800">Monthly Revenue Trend</h3>
            <select className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold outline-none">
              <option>Year 2026</option>
              <option>Year 2025</option>
            </select>
          </div>
          
          <div className="h-64 flex items-end justify-between space-x-2 pt-10">
            {revenueData.map((d, i) => {
                const height = (d.totalRevenue / 6000) * 100;
                return (
                    <div key={i} className="flex-1 flex flex-col items-center group relative cursor-pointer">
                        <div className="absolute -top-10 bg-[#1e3a5f] text-white text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                            ${d.totalRevenue}
                        </div>
                        <div 
                            className="w-full bg-blue-500/10 group-hover:bg-blue-500 rounded-t-xl transition-all duration-500" 
                            style={{ height: `${height}%` }}
                        ></div>
                        <span className="text-[10px] font-black text-slate-400 mt-4 uppercase rotate-[-45deg] lg:rotate-0">
                            {d.monthName.slice(0, 3)}
                        </span>
                    </div>
                );
            })}
          </div>
        </div>

        <div className="bg-[#1e3a5f] text-white border border-slate-200 rounded-[2.5rem] p-8 shadow-xl relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-lg font-bold mb-6">Staff Contribution</h3>
            <div className="space-y-6">
                {[
                    { name: "Dr. Smith", count: 45, perf: 92 },
                    { name: "Dr. Adams", count: 38, perf: 88 },
                    { name: "Pharmacist Lee", count: 112, perf: 95 }
                ].map((staff, i) => (
                    <div key={i} className="space-y-2">
                        <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                            <span>{staff.name}</span>
                            <span>{staff.count} Operations</span>
                        </div>
                        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-400 rounded-full" style={{ width: `${staff.perf}%` }}></div>
                        </div>
                    </div>
                ))}
            </div>
            
            <div className="mt-10 p-6 bg-white/5 rounded-3xl border border-white/10">
                <div className="text-[10px] font-black uppercase text-white/40 tracking-widest mb-1">Top Performer</div>
                <div className="text-xl font-bold">Dr. John Smith</div>
                <div className="text-xs text-blue-400 mt-1">98% Patient Satisfaction Rate</div>
            </div>
          </div>
          
          {/* Background Decoration */}
          <div className="absolute top-[-10%] right-[-10%] w-40 h-40 bg-blue-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-40 h-40 bg-blue-600/10 rounded-full blur-3xl"></div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
