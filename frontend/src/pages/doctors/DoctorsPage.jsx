import { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import { apiGet, apiPost } from "../../utils/apiClient.js";
import RoleGuard from "../../components/auth/RoleGuard.jsx";

/* ─── helpers ─────────────────────────────────────────────────── */
const EMPTY_FORM = {
  firstName: "",
  lastName: "",
  email: "",
  specialization: "",
  licenseNumber: "",
  departmentId: "",
  consultationFee: "",
};

/* ─── small sub-components ────────────────────────────────────── */
function Spinner() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
    </div>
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

/* ─── registration modal ──────────────────────────────────────── */
function RegisterModal({ onClose, onSuccess }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [departments, setDepartments] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);
  const backdropRef = useRef(null);

  useEffect(() => {
    // Fetch departments for the dropdown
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
        availabilitySchedule: [], // Default empty array as we rely on appointments for schedule
      };
      await apiPost("/doctors", payload);
      onSuccess();
    } catch (err) {
      setApiError(err.message || "Failed to register doctor. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition";
  const selectClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition";

  return (
    <div
      ref={backdropRef}
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Register New Doctor</h2>
            <p className="text-sm text-gray-500 mt-0.5">Create a doctor profile and linked user account</p>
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
          <form id="register-doctor-form" onSubmit={handleSubmit} noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <FormField label="First Name" id="firstName">
                <input id="firstName" name="firstName" type="text" required value={form.firstName} onChange={handleChange} className={inputClass} />
              </FormField>
              <FormField label="Last Name" id="lastName">
                <input id="lastName" name="lastName" type="text" required value={form.lastName} onChange={handleChange} className={inputClass} />
              </FormField>
              <div className="sm:col-span-2">
                <FormField label="Email" id="email">
                  <input id="email" name="email" type="email" required value={form.email} onChange={handleChange} className={inputClass} />
                </FormField>
              </div>
              <FormField label="Specialization" id="specialization">
                <input id="specialization" name="specialization" type="text" required value={form.specialization} onChange={handleChange} placeholder="e.g. Cardiology" className={inputClass} />
              </FormField>
              <FormField label="License Number" id="licenseNumber">
                <input id="licenseNumber" name="licenseNumber" type="text" required value={form.licenseNumber} onChange={handleChange} className={inputClass} />
              </FormField>
              <FormField label="Department" id="departmentId">
                <select id="departmentId" name="departmentId" required value={form.departmentId} onChange={handleChange} className={selectClass}>
                  <option value="">Select department</option>
                  {departments.map((dep) => (
                    <option key={dep.id} value={dep.id}>{dep.name}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Consultation Fee ($)" id="consultationFee">
                <input id="consultationFee" name="consultationFee" type="number" step="0.01" min="0" required value={form.consultationFee} onChange={handleChange} className={inputClass} />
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
          <button type="submit" form="register-doctor-form" disabled={submitting} className="px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition flex items-center gap-2">
            {submitting && (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4l-3 3-3-3h4z" />
              </svg>
            )}
            {submitting ? "Registering…" : "Register Doctor"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── main page ───────────────────────────────────────────────── */
export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);

  const debounceRef = useRef(null);

  const fetchDoctors = useCallback(async (currentPage, currentSearch) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: currentPage, limit: 12 });
      if (currentSearch) params.set("search", currentSearch);

      const res = await apiGet(`/doctors?${params.toString()}`);
      setDoctors(res.data || []);
      setPagination(res.pagination || null);
    } catch (err) {
      setError(err.message || "Failed to load doctors.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDoctors(page, search);
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearch(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPage(1);
      fetchDoctors(1, val);
    }, 300);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* page header */}
      <div className="bg-white border-b border-gray-200 px-6 py-5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Doctors</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {pagination ? `${pagination.total} total doctor${pagination.total !== 1 ? "s" : ""}` : "View our medical staff"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={handleSearchChange}
                placeholder="Search specialty..."
                className="pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-56 transition"
              />
            </div>
            <RoleGuard allowedRoles={["SUPER_ADMIN"]}>
              <button
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#1e3a5f] text-white text-sm font-bold rounded-xl hover:bg-[#152943] transition shadow-lg shadow-blue-900/10"
              >
                <span className="text-xl leading-none">+</span>
                <span>Register New Doctor</span>
              </button>
            </RoleGuard>
          </div>
        </div>
      </div>

      {/* content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {loading && <Spinner />}

        {!loading && error && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <p className="text-gray-700 font-medium">{error}</p>
            <button onClick={() => fetchDoctors(page, search)} className="text-sm text-blue-600 hover:underline">
              Try again
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            {doctors.length === 0 ? (
              <div className="text-center py-20 text-gray-500">
                {search ? `No doctors matching "${search}"` : "No doctors found"}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {doctors.map((doc) => (
                  <div key={doc.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition">
                    <div className="p-6">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold shrink-0">
                          {(doc.firstName?.[0] || "")}{(doc.lastName?.[0] || "")}
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-900 leading-tight">Dr. {doc.firstName} {doc.lastName}</h3>
                          <p className="text-sm text-blue-600 font-medium">{doc.specialization}</p>
                        </div>
                      </div>
                      
                      <div className="space-y-3 pt-4 border-t border-gray-100">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-500">Department</span>
                          <span className="font-medium text-gray-900">{doc.department?.name || "—"}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-500">Consultation Fee</span>
                          <span className="font-medium text-gray-900">${parseFloat(doc.consultationFee).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-500">License</span>
                          <span className="font-mono text-gray-600 bg-gray-50 px-2 py-0.5 rounded">{doc.licenseNumber}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 px-6 py-4 border-t border-gray-100">
                      <Link
                        to={`/doctors/${doc.id}`}
                        className="w-full inline-flex justify-center items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 transition"
                      >
                        View Profile & Schedule
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* pagination controls */}
            {pagination && pagination.totalPages > 1 && (
              <div className="mt-8 flex items-center justify-between">
                <p className="text-sm text-gray-500">Page {pagination.page} of {pagination.totalPages}</p>
                <div className="flex items-center gap-2">
                  <button
                    disabled={!pagination.hasPreviousPage}
                    onClick={() => setPage((p) => p - 1)}
                    className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition"
                  >
                    Previous
                  </button>
                  <button
                    disabled={!pagination.hasNextPage}
                    onClick={() => setPage((p) => p + 1)}
                    className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {showModal && (
        <RegisterModal
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            setShowModal(false);
            fetchDoctors(page, search);
          }}
        />
      )}
    </div>
  );
}
