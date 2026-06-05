import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

const Layout = () => {
  const { user } = useAuth();
  const location = useLocation();

  // Simple title mapper
  const getPageTitle = (pathname) => {
    if (pathname === "/dashboard") return "Overview Dashboard";
    if (pathname.includes("/patients")) return "Patient Management";
    if (pathname.includes("/doctors")) return "Medical Staff";
    if (pathname.includes("/appointments")) return "Appointment Scheduling";
    if (pathname.includes("/billing/invoices")) return "Billing & Invoices";
    if (pathname.includes("/pharmacy/inventory")) return "Pharmacy Inventory";
    if (pathname.includes("/admin/users")) return "User Management";
    if (pathname.includes("/admin/audit-logs")) return "System Audit Logs";
    return "CareAxis Portal";
  };

  const title = getPageTitle(location.pathname);

  return (
    <div className="flex min-h-screen bg-[#f8fafc] font-sans">
      <Sidebar />
      
      <div className="flex-1 ml-[280px] flex flex-col transition-all duration-300">
        {/* Top Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-10 shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">{title}</h2>
            <div className="flex items-center space-x-2 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">System Operational</span>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3 border-l border-slate-100 pl-6">
              <div className="text-right hidden sm:block">
                <div className="text-sm font-bold text-slate-800">{user?.firstName} {user?.lastName}</div>
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-tighter">{user?.role}</div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1e3a5f] to-[#2a528a] flex items-center justify-center text-white font-bold shadow-md shadow-blue-900/10 ring-2 ring-white">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
            </div>

            {/* Header Logout Button */}
            <button 
              onClick={() => {
                localStorage.removeItem("hms_token");
                localStorage.removeItem("hms_user");
                window.location.href = "/login";
              }}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-all duration-300 group shadow-sm"
              title="End Session"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-8 animate-in fade-in slide-in-from-bottom-2 duration-700">
          <Outlet />
        </main>
      </div>
    </div>
  );
};


export default Layout;
