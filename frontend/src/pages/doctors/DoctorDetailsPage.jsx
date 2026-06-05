import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { apiGet, apiPatch } from "../../utils/apiClient.js";
import RoleGuard from "../../components/auth/RoleGuard.jsx";

/* ─── helpers ─────────────────────────────────────────────────── */
function Spinner() {
  return (
    <div className="flex items-center justify-center py-20 min-h-screen">
      <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
    </div>
  );
}

function Badge({ children, color = "gray", className = "" }) {
  const palettes = {
    red: "bg-red-100 text-red-700",
    green: "bg-green-100 text-green-700",
    blue: "bg-blue-100 text-blue-700",
    gray: "bg-gray-100 text-gray-600",
    yellow: "bg-yellow-100 text-yellow-700",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${palettes[color]} ${className}`}>
      {children}
    </span>
  );
}

function FormField({ label, id, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

/* ─── edit modal ──────────────────────────────────────── */
function EditModal({ doctor, onClose, onSuccess }) {
  const [form, setForm] = useState({
    specialization: doctor.specialization || "",
    consultationFee: doctor.consultationFee || "",
    departmentId: doctor.departmentId || "",
  });
  const [departments, setDepartments] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);
  const backdropRef = useRef(null);

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await apiGet("/departments?limit=100");
        setDepartments(res.data || []);
      } catch (err) {
        console.error("Failed to load departments:", err);
      }
    };
    fetchDepartments();
  }, []);

  const handleBackdropClick = (e) => {
    if (e.target === backdropRef.current) onClose();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);
    setSubmitting(true);

    try {
      const payload = {
        ...form,
        consultationFee: parseFloat(form.consultationFee) || 0,
      };
      await apiPatch(`/doctors/${doctor.id}`, payload);
      onSuccess();
    } catch (err) {
      setApiError(err.message || "Failed to update doctor. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition";
  const selectClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition";

  return (
    <div
      ref={backdropRef}
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Edit Doctor Profile</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-6 py-5">
          <form id="edit-doctor-form" onSubmit={handleSubmit} noValidate>
            <div className="space-y-4 mb-5">
              <FormField label="Specialization" id="specialization">
                <input id="specialization" name="specialization" type="text" value={form.specialization} onChange={handleChange} className={inputClass} />
              </FormField>
              <FormField label="Department" id="departmentId">
                <select id="departmentId" name="departmentId" value={form.departmentId} onChange={handleChange} className={selectClass}>
                  <option value="">Select department</option>
                  {departments.map((dep) => (
                    <option key={dep.id} value={dep.id}>{dep.name}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Consultation Fee ($)" id="consultationFee">
                <input id="consultationFee" name="consultationFee" type="number" step="0.01" min="0" value={form.consultationFee} onChange={handleChange} className={inputClass} />
              </FormField>
            </div>

            {apiError && (
              <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2">
                <svg className="w-4 h-4 text-red-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm text-red-700">{apiError}</p>
              </div>
            )}
          </form>
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-3">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition">
            Cancel
          </button>
          <button type="submit" form="edit-doctor-form" disabled={submitting} className="px-5 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition flex items-center gap-2">
            {submitting ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── main page ───────────────────────────────────────────────── */
export default function DoctorDetailsPage() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const fetchDoctor = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiGet(`/doctors/${id}`);
      setDoctor(res.data);
    } catch (err) {
      setError(err.message || "Failed to load doctor details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDoctor();
  }, [fetchDoctor]);

  if (loading) return <Spinner />;

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 min-h-screen gap-4 bg-slate-50">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
          <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-gray-900 text-center">{error}</h2>
        <Link to="/doctors" className="mt-4 px-4 py-2 bg-white text-gray-700 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-50 transition">
          Back to Doctors
        </Link>
      </div>
    );
  }

  if (!doctor) return null;

  const getStatusColor = (status) => {
    switch (status) {
      case "COMPLETED": return "green";
      case "CONFIRMED": return "blue";
      case "PENDING": return "yellow";
      case "NO_SHOW": return "red";
      case "CANCELLED": return "gray";
      default: return "gray";
    }
  };

  const getDuration = (start, end) => {
    const diff = new Date(end).getTime() - new Date(start).getTime();
    return Math.round(diff / 60000);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* Top actions */}
        <div className="flex items-center justify-between mb-6">
          <Link to="/doctors" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Doctors
          </Link>
          <RoleGuard allowedRoles={["ADMIN", "RECEPTIONIST"]}>
            <button
              onClick={() => setShowEditModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white text-gray-700 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-50 transition shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
              Edit Profile
            </button>
          </RoleGuard>
        </div>

        <div className="space-y-6">
          {/* Section 1: Header */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 flex flex-col md:flex-row items-center md:items-start gap-8">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold shrink-0 shadow-inner">
              {(doctor.firstName?.[0] ?? "").toUpperCase()}
              {(doctor.lastName?.[0] ?? "").toUpperCase()}
            </div>
            
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Dr. {doctor.firstName} {doctor.lastName}
              </h1>
              <p className="text-lg text-indigo-600 font-medium mb-4">{doctor.specialization}</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-y-4 gap-x-8 pt-4 border-t border-gray-100 text-sm">
                <div>
                  <span className="block text-gray-500 mb-1">Department</span>
                  <span className="font-semibold text-gray-900">{doctor.department?.name || "—"}</span>
                </div>
                <div>
                  <span className="block text-gray-500 mb-1">License No.</span>
                  <span className="font-mono bg-gray-100 text-gray-700 px-2 py-0.5 rounded">{doctor.licenseNumber || "—"}</span>
                </div>
                <div>
                  <span className="block text-gray-500 mb-1">Consultation Fee</span>
                  <span className="font-semibold text-gray-900">${parseFloat(doctor.consultationFee).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Schedule (Appointments) */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-200 bg-gray-50">
              <h2 className="text-lg font-semibold text-gray-900">Upcoming Schedule</h2>
              <p className="text-sm text-gray-500 mt-0.5">Scheduled appointments and consultations</p>
            </div>
            
            <div className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-white text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100">
                    <tr>
                      <th className="px-6 py-4 font-medium">Date & Time</th>
                      <th className="px-6 py-4 font-medium">Patient</th>
                      <th className="px-6 py-4 font-medium">Reason</th>
                      <th className="px-6 py-4 font-medium">Status</th>
                      <th className="px-6 py-4 font-medium text-right">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {doctor.appointments?.length > 0 ? (
                      doctor.appointments.map((app) => (
                        <tr key={app.id} className="hover:bg-indigo-50/50 transition">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="font-medium text-gray-900">{new Date(app.scheduledStart).toLocaleDateString()}</span>
                            <span className="text-gray-500 ml-2">{new Date(app.scheduledStart).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                          </td>
                          <td className="px-6 py-4">
                            <Link to={`/patients/${app.patientId}`} className="font-medium text-indigo-600 hover:underline">
                              {app.patient?.firstName} {app.patient?.lastName}
                            </Link>
                          </td>
                          <td className="px-6 py-4 text-gray-600 truncate max-w-[200px]">
                            {app.reason || "—"}
                          </td>
                          <td className="px-6 py-4">
                            <Badge color={getStatusColor(app.status)}>{app.status}</Badge>
                          </td>
                          <td className="px-6 py-4 text-right text-gray-600">
                            {getDuration(app.scheduledStart, app.scheduledEnd)} mins
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                          <div className="flex flex-col items-center gap-2">
                            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span>No upcoming appointments scheduled.</span>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showEditModal && (
        <EditModal
          doctor={doctor}
          onClose={() => setShowEditModal(false)}
          onSuccess={() => {
            setShowEditModal(false);
            fetchDoctor();
          }}
        />
      )}
    </div>
  );
}
