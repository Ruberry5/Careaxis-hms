import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import RoleGuard from "../../components/auth/RoleGuard";
import { apiGet, apiPost } from "../../utils/apiClient";

const RegisterPatientModal = ({ onClose, onSuccess }) => {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    gender: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);
    setSubmitting(true);
    try {
      await apiPost("/patients", form);
      onSuccess();
    } catch (err) {
      setApiError(err.message || "Failed to register patient");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
        <h2 className="text-xl font-bold mb-4">Register New Patient</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">First Name</label>
              <input required name="firstName" value={form.firstName} onChange={handleChange} className="w-full border rounded-lg p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Last Name</label>
              <input required name="lastName" value={form.lastName} onChange={handleChange} className="w-full border rounded-lg p-2" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} className="w-full border rounded-lg p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Phone</label>
            <input name="phone" type="tel" value={form.phone} onChange={handleChange} className="w-full border rounded-lg p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Gender</label>
            <select name="gender" value={form.gender} onChange={handleChange} className="w-full border rounded-lg p-2">
              <option value="">Select gender</option>
              {["Male", "Female", "Other"].map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          {apiError && <p className="text-red-600 text-sm">{apiError}</p>}
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={onClose} className="px-4 py-2 border rounded-lg hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={submitting} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
              {submitting ? "Saving..." : "Register"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const PatientsPage = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  const fetchPatients = async () => {
    try {
      const resp = await apiGet("/patients");
      setPatients(resp.data || []);
    } catch (err) {
      console.error("Failed to fetch patients:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const filteredPatients = useMemo(() => {
    return patients.filter((p) => {
      const search = searchTerm.toLowerCase();
      return (
        p.firstName.toLowerCase().includes(search) ||
        p.lastName.toLowerCase().includes(search) ||
        p.email?.toLowerCase().includes(search)
      );
    });
  }, [patients, searchTerm]);

  const getBloodBadgeColor = (type) => {
    if (!type) return "bg-gray-100 text-gray-700";
    if (type.startsWith("O")) return "bg-red-100 text-red-700 border-red-200";
    if (type.startsWith("A")) return "bg-blue-100 text-blue-700 border-blue-200";
    if (type.startsWith("B")) return "bg-emerald-100 text-emerald-700 border-emerald-200";
    if (type.startsWith("AB")) return "bg-purple-100 text-purple-700 border-purple-200";
    return "bg-gray-100 text-gray-700";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Patients Repository</h1>
          <p className="text-slate-500 text-sm">Manage and view all registered hospital patients</p>
        </div>
        <RoleGuard allowedRoles={["ADMIN", "RECEPTIONIST", "SUPER_ADMIN"]}>
          <Link 
            to="/patients/new"
            className="bg-[#1e3a5f] hover:bg-[#152943] text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-blue-900/10 flex items-center space-x-2">
            <span className="text-xl leading-none">+</span>
            <span>Register New Patient</span>
          </Link>
        </RoleGuard>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
             <div className="w-5 h-5 border-2 border-current rounded-full relative">
                <div className="absolute -bottom-1 -right-1 w-2 h-0.5 bg-current rotate-45 transform origin-left"></div>
             </div>
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl focus:ring-[#1e3a5f] focus:border-[#1e3a5f] text-sm placeholder-slate-400 transition-all bg-slate-50/50"
            placeholder="Search patients by name, email, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Patients Table Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">Patient</th>
                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">Contact Details</th>
                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-slate-400 text-center">Blood</th>
                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">Gender</th>
                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">Date of Birth</th>
                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-slate-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr><td colSpan="6" className="text-center py-10 text-slate-400 font-medium italic">Synchronizing patient records...</td></tr>
              ) : filteredPatients.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-10 text-slate-400">No patients found.</td></tr>
              ) : filteredPatients.map((patient) => (
                <tr key={patient.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-500 font-bold text-xs group-hover:from-[#1e3a5f] group-hover:to-[#2a528a] group-hover:text-white transition-all duration-300">
                        {patient.firstName?.[0]}{patient.lastName?.[0]}
                      </div>
                      <div>
                        <div className="font-bold text-slate-800 text-sm">{patient.firstName} {patient.lastName}</div>
                        <div className="text-[10px] font-mono text-slate-400">ID: {patient.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-slate-600 font-medium">{patient.email}</div>
                    <div className="text-xs text-slate-400">{patient.phone}</div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2.5 py-1 rounded-md text-xs font-bold border ${getBloodBadgeColor(patient.bloodType)}`}>
                      {patient.bloodType || 'N/A'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-1 rounded capitalize">
                      {patient.gender}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500 font-medium">
                    {patient.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString("en-US", { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      to={`/patients/${patient.id}`}
                      className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-[11px] font-bold hover:bg-[#1e3a5f] hover:text-white hover:border-[#1e3a5f] transition-all"
                    >
                      <span>View Record</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Footer */}
        <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs text-slate-400 font-medium italic">
            Displaying {filteredPatients.length} hospital records
          </span>
          <div className="flex space-x-2">
            <button className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-bold text-slate-400 cursor-not-allowed">Previous</button>
            <button className="px-3 py-1 bg-white border border-slate-200 rounded text-xs font-bold text-slate-400 cursor-not-allowed">Next</button>
          </div>
        </div>
      </div>
      
      {showRegisterModal && (
        <RegisterPatientModal 
          onClose={() => setShowRegisterModal(false)}
          onSuccess={() => {
            setShowRegisterModal(false);
            fetchPatients();
          }}
        />
      )}
    </div>
  );
};

export default PatientsPage;
