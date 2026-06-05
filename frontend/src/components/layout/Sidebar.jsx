import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

const Sidebar = () => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    if (logout) logout();
    navigate("/login");
  };

  // Define sections with role filtering
  const allSections = [
    {
      title: "Overview",
      roles: ["SUPER_ADMIN", "ADMIN", "DOCTOR", "RECEPTIONIST", "PATIENT", "PHARMACIST"],
      links: [
        { to: "/dashboard", label: "Dashboard", iconColor: "bg-blue-400" },
      ],
    },
    {
      title: "Patient Care",
      roles: ["SUPER_ADMIN", "ADMIN", "DOCTOR", "RECEPTIONIST"],
      links: [
        { to: "/patients", label: "Patients List", iconColor: "bg-emerald-400" },
        { to: "/appointments", label: "Appointments", iconColor: "bg-amber-400" },
      ],
    },
    {
      title: "Clinical",
      roles: ["SUPER_ADMIN", "ADMIN", "DOCTOR", "PHARMACIST"],
      links: [
        { to: "/doctors", label: "Doctors Directory", iconColor: "bg-indigo-400" },
        { to: "/pharmacy/inventory", label: "Pharmacy Inventory", iconColor: "bg-pink-400" },
        { to: "/lab", label: "Laboratory", iconColor: "bg-purple-400" },
        { to: "/telemedicine", label: "Telemedicine", iconColor: "bg-cyan-400" },
      ],
    },
    {
      title: "Facility",
      roles: ["SUPER_ADMIN", "ADMIN", "DOCTOR", "RECEPTIONIST"],
      links: [
        { to: "/beds", label: "Bed Management", iconColor: "bg-teal-400" },
      ],
    },
    {
      title: "Finance",
      roles: ["SUPER_ADMIN", "ADMIN", "RECEPTIONIST"],
      links: [
        { to: "/billing/invoices", label: "Billing & Invoices" },
      ],
    },
    {
      title: "Administration",
      roles: ["SUPER_ADMIN", "ADMIN"],
      links: [
        { to: "/admin/invitations", label: "Staff Invitations", iconColor: "bg-orange-400" },
        { to: "/admin/users", label: "Staff Directory", iconColor: "bg-slate-400" },
      ],
    },
    {
      title: "System Control",
      roles: ["SUPER_ADMIN"],
      links: [
        { to: "/admin/audit-logs", label: "Security Logs", iconColor: "bg-rose-400" },
        { to: "/admin/reports", label: "System Analytics", iconColor: "bg-purple-400" },
      ],
    }
  ];

  const visibleSections = role === "SUPER_ADMIN" 
    ? allSections 
    : allSections.filter(section => section.roles.includes(role));

  return (
    <aside className="w-[280px] bg-[#1a3352] h-screen flex flex-col text-white fixed left-0 top-0 z-30 shadow-[4px_0_24px_rgba(0,0,0,0.1)] border-r border-white/5 overflow-y-auto font-sans">
      {/* Premium Branding */}
      <div className="p-10 flex flex-col items-center justify-center border-b border-white/5 pb-8 pt-12">
        <img src="/logo.png" alt="CareAxis" className="h-12 w-auto mb-2" />
        <span className="block text-[8px] uppercase tracking-[0.4em] font-black text-white/30">Hospital Core</span>
      </div>

      {/* Navigation Scroll Area */}
      <nav className="flex-1 overflow-y-auto px-6 py-10 space-y-12 custom-scrollbar">
        {visibleSections.map((section) => (
          <div key={section.title} className="space-y-4">
            <h3 className="text-xs uppercase font-black text-slate-300 tracking-[0.25em] px-4">{section.title}</h3>
            <div className="space-y-1">
              {section.links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `flex items-center px-6 py-4 rounded-xl transition-all duration-300 group ${
                      isActive ? "bg-blue-500 text-white border-l-4 border-white font-bold shadow-lg shadow-blue-500/30" : "text-slate-200 hover:bg-white/10 hover:text-white border-l-4 border-transparent"
                    }`
                  }
                >
                  <span className="text-sm tracking-wide">{link.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer / User Profile Summary */}
      <div className="p-6 bg-white/[0.02] border-t border-white/5">
        <div className="p-4 bg-white/5 rounded-3xl flex items-center justify-between">
            <div className="flex items-center space-x-3 overflow-hidden">
                <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs uppercase">
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                </div>
                <div className="overflow-hidden">
                    <div className="text-sm font-bold text-white truncate">{user?.firstName}</div>
                    <div className="text-xs text-slate-400 uppercase font-black tracking-tighter">{role}</div>
                </div>
            </div>
            <button 
                onClick={handleLogout}
                className="p-2 text-white/20 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
                title="Sign Out"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

