import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { apiGet, apiPatch } from "../../utils/apiClient.js";
import RoleGuard from "../../components/auth/RoleGuard.jsx";

/* ─── helpers ─────────────────────────────────────────────────── */
const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const GENDERS = ["MALE", "FEMALE", "OTHER"];

/* ─── small sub-components ────────────────────────────────────── */
function Spinner() {
  return (
    <div className="flex items-center justify-center py-20 min-h-screen">
      <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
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
function EditModal({ patient, onClose, onSuccess }) {
  const [form, setForm] = useState({
    firstName: patient.firstName || "",
    lastName: patient.lastName || "",
    dateOfBirth: patient.dateOfBirth ? patient.dateOfBirth.split("T")[0] : "",
    gender: patient.gender || "",
    bloodType: patient.bloodGroup || "",
    phone: patient.phone || "",
    email: patient.email || "",
    address: patient.address || "",
    emergencyContactName: patient.emergencyContactName || "",
    emergencyContactPhone: patient.emergencyContactPhone || "",
    emergencyContactRelationship: patient.emergencyContactRelationship || "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);
  const backdropRef = useRef(null);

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
        dateOfBirth: form.dateOfBirth ? new Date(form.dateOfBirth).toISOString() : undefined,
      };
      await apiPatch(`/patients/${patient.id}`, payload);
      onSuccess();
    } catch (err) {
      setApiError(err.message || "Failed to update patient. Please try again.");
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
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Edit Patient</h2>
            <p className="text-sm text-gray-500 mt-0.5">Update patient record</p>
          </div>
          <button
            id="close-edit-modal"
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
          <form id="edit-patient-form" onSubmit={handleSubmit} noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <FormField label="First Name" id="firstName">
                <input id="firstName" name="firstName" type="text" value={form.firstName} onChange={handleChange} className={inputClass} />
              </FormField>
              <FormField label="Last Name" id="lastName">
                <input id="lastName" name="lastName" type="text" value={form.lastName} onChange={handleChange} className={inputClass} />
              </FormField>
              <FormField label="Date of Birth" id="dateOfBirth">
                <input id="dateOfBirth" name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} className={inputClass} />
              </FormField>
              <FormField label="Gender" id="gender">
                <select id="gender" name="gender" value={form.gender} onChange={handleChange} className={selectClass}>
                  <option value="">Select gender</option>
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>{g.charAt(0) + g.slice(1).toLowerCase()}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Blood Type" id="bloodType">
                <select id="bloodType" name="bloodType" value={form.bloodType} onChange={handleChange} className={selectClass}>
                  <option value="">Select blood type</option>
                  {BLOOD_TYPES.map((bt) => (
                    <option key={bt} value={bt}>{bt}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Email" id="email">
                <input id="email" name="email" type="email" value={form.email} onChange={handleChange} className={inputClass} />
              </FormField>
              <FormField label="Phone" id="phone">
                <input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange} className={inputClass} />
              </FormField>
              <div className="sm:col-span-2">
                <FormField label="Address" id="address">
                  <input id="address" name="address" type="text" value={form.address} onChange={handleChange} className={inputClass} />
                </FormField>
              </div>
              <FormField label="Emergency Contact Name" id="emergencyContactName">
                <input id="emergencyContactName" name="emergencyContactName" type="text" value={form.emergencyContactName} onChange={handleChange} className={inputClass} />
              </FormField>
              <FormField label="Emergency Phone" id="emergencyContactPhone">
                <input id="emergencyContactPhone" name="emergencyContactPhone" type="tel" value={form.emergencyContactPhone} onChange={handleChange} className={inputClass} />
              </FormField>
              <FormField label="Emergency Relationship" id="emergencyContactRelationship">
                <input id="emergencyContactRelationship" name="emergencyContactRelationship" type="text" value={form.emergencyContactRelationship} onChange={handleChange} className={inputClass} />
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
          <button type="submit" form="edit-patient-form" disabled={submitting} className="px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition flex items-center gap-2">
            {submitting && (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4l-3 3-3-3h4z" />
              </svg>
            )}
            {submitting ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── main page ───────────────────────────────────────────────── */
export default function PatientDetailsPage() {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("appointments");
  const [showEditModal, setShowEditModal] = useState(false);

  const fetchPatient = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiGet(`/patients/${id}`);
      setPatient(res.data);
    } catch (err) {
      setError(err.message || "Failed to load patient details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPatient();
  }, [fetchPatient]);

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
        <Link to="/patients" className="mt-4 px-4 py-2 bg-white text-gray-700 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-50 transition">
          Back to Patients
        </Link>
      </div>
    );
  }

  if (!patient) return null;

  const bloodTypeColor = (bt) => {
    if (!bt) return "gray";
    if (bt.includes("O")) return "green";
    if (bt.includes("AB")) return "red";
    if (bt.includes("A")) return "blue";
    return "gray";
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "COMPLETED": case "PAID": return "green";
      case "CONFIRMED": return "blue";
      case "PENDING": case "PARTIAL": return "yellow";
      case "NO_SHOW": case "UNPAID": return "red";
      case "CANCELLED": return "gray";
      default: return "gray";
    }
  };

  const getDuration = (start, end) => {
    const diff = new Date(end).getTime() - new Date(start).getTime();
    return Math.round(diff / 60000);
  };

  const allergiesArray = patient.allergies ? patient.allergies.split(",").map(a => a.trim()).filter(Boolean) : [];
  const chronicConditionsArray = patient.chronicConditions ? patient.chronicConditions.split(",").map(c => c.trim()).filter(Boolean) : [];
  const noMedicalBackground = allergiesArray.length === 0 && chronicConditionsArray.length === 0;

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* Top actions */}
        <div className="flex items-center justify-between mb-6">
          <Link to="/patients" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Patients
          </Link>
          <RoleGuard allowedRoles={["ADMIN", "RECEPTIONIST"]}>
            <button
              onClick={() => setShowEditModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white text-gray-700 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-50 transition shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
              Edit Patient
            </button>
          </RoleGuard>
        </div>

        <div className="space-y-6">
          {/* Section 1: Header */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex items-start gap-6">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold shrink-0 shadow-inner">
              {(patient.firstName?.[0] ?? "").toUpperCase()}
              {(patient.lastName?.[0] ?? "").toUpperCase()}
            </div>
            <div className="flex-1">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {patient.firstName} {patient.lastName}
                  </h1>
                  <div className="flex items-center gap-3 mt-2 text-sm text-gray-600">
                    <span className="font-mono bg-gray-100 text-gray-700 px-2.5 py-1 rounded text-xs tracking-wide">
                      {patient.mrn}
                    </span>
                    <span className="capitalize flex items-center gap-1.5">
                      {patient.gender === 'MALE' ? '♂' : patient.gender === 'FEMALE' ? '♀' : '⚧'}
                      {patient.gender?.toLowerCase() || "—"}
                    </span>
                  </div>
                </div>
                <div>
                  <Badge color={bloodTypeColor(patient.bloodGroup)} className="text-sm px-3 py-1">
                    Blood Type: {patient.bloodGroup || "Unknown"}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Personal & Contact Grid */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4 pb-4 border-b border-gray-100">Personal & Contact Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-8">
              <div>
                <p className="text-sm font-medium text-gray-500">Date of Birth</p>
                <p className="mt-1 text-sm text-gray-900">{patient.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString() : "—"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Phone</p>
                <p className="mt-1 text-sm text-gray-900">{patient.phone || "—"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Email</p>
                <p className="mt-1 text-sm text-gray-900">{patient.email || "—"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Address</p>
                <p className="mt-1 text-sm text-gray-900">{patient.address || "—"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Emergency Contact</p>
                <p className="mt-1 text-sm text-gray-900">
                  {patient.emergencyContactName ? (
                    <>
                      {patient.emergencyContactName} <span className="text-gray-400">({patient.emergencyContactRelationship || "Relation Not Set"})</span>
                    </>
                  ) : "—"}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Emergency Phone</p>
                <p className="mt-1 text-sm text-gray-900">{patient.emergencyContactPhone || "—"}</p>
              </div>
              {patient.insuranceProvider && (
                <div>
                  <p className="text-sm font-medium text-gray-500">Insurance Provider</p>
                  <p className="mt-1 text-sm text-gray-900">{patient.insuranceProvider}</p>
                </div>
              )}
              {patient.insurancePolicyNumber && (
                <div>
                  <p className="text-sm font-medium text-gray-500">Policy Number</p>
                  <p className="mt-1 text-sm text-gray-900">{patient.insurancePolicyNumber}</p>
                </div>
              )}
            </div>
          </div>

          {/* Section 3: Medical Background */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4 pb-4 border-b border-gray-100">Medical Background</h2>
            {noMedicalBackground ? (
              <p className="text-sm text-gray-500 italic">None recorded</p>
            ) : (
              <div className="space-y-4">
                {allergiesArray.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-2">Known Allergies</p>
                    <div className="flex flex-wrap gap-2">
                      {allergiesArray.map((allergy, idx) => (
                        <span key={idx} className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-red-50 text-red-700 border border-red-100">
                          {allergy}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {chronicConditionsArray.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-2">Chronic Conditions</p>
                    <div className="flex flex-wrap gap-2">
                      {chronicConditionsArray.map((cond, idx) => (
                        <span key={idx} className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-orange-50 text-orange-700 border border-orange-100">
                          {cond}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Section 4: Tabbed Interface */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="border-b border-gray-200">
              <nav className="flex -mb-px px-6">
                {["appointments", "prescriptions", "invoices"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`shrink-0 py-4 px-4 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === tab
                        ? "border-blue-500 text-blue-600"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </nav>
            </div>
            <div className="p-0">
              {/* Appointments Tab */}
              {activeTab === "appointments" && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50/50 text-gray-500 text-xs uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-4 font-medium">Date & Time</th>
                        <th className="px-6 py-4 font-medium">Doctor</th>
                        <th className="px-6 py-4 font-medium">Status</th>
                        <th className="px-6 py-4 font-medium text-right">Duration</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {patient.appointments?.length > 0 ? (
                        patient.appointments.map((app) => (
                          <tr key={app.id} className="hover:bg-gray-50/50 transition">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="font-medium text-gray-900">{new Date(app.scheduledStart).toLocaleDateString()}</span>
                              <span className="text-gray-500 ml-2">{new Date(app.scheduledStart).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </td>
                            <td className="px-6 py-4">
                              <p className="font-medium text-gray-900">Dr. {app.doctor?.firstName} {app.doctor?.lastName}</p>
                              <p className="text-xs text-gray-500">{app.doctor?.specialization}</p>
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
                          <td colSpan="4" className="px-6 py-8 text-center text-gray-500">No appointments found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Prescriptions Tab */}
              {activeTab === "prescriptions" && (
                <div className="p-6">
                  {patient.prescriptions?.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {patient.prescriptions.map((rx) => (
                        <div key={rx.id} className="border border-gray-200 rounded-xl p-5 hover:border-blue-300 transition shadow-sm">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <p className="font-medium text-gray-900">Dr. {rx.doctor?.firstName} {rx.doctor?.lastName}</p>
                              <p className="text-xs text-gray-500 mt-0.5">Issued: {new Date(rx.createdAt).toLocaleDateString()}</p>
                            </div>
                            <Badge color={rx.status === "ISSUED" ? "blue" : rx.status === "DISPENSED" ? "green" : "gray"}>
                              {rx.status}
                            </Badge>
                          </div>
                          <div className="space-y-3 pt-4 border-t border-gray-100">
                            {rx.items?.map((item) => (
                              <div key={item.id} className="bg-gray-50 p-3 rounded-lg">
                                <p className="font-medium text-sm text-gray-900">{item.medication?.name}</p>
                                <p className="text-xs text-gray-600 mt-1"><span className="font-medium text-gray-500">Dosage:</span> {item.dosage}</p>
                                {item.instructions && <p className="text-xs text-gray-600 mt-0.5"><span className="font-medium text-gray-500">Instructions:</span> {item.instructions}</p>}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">No prescriptions found.</div>
                  )}
                </div>
              )}

              {/* Invoices Tab */}
              {activeTab === "invoices" && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50/50 text-gray-500 text-xs uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-4 font-medium">Invoice ID</th>
                        <th className="px-6 py-4 font-medium">Date Created</th>
                        <th className="px-6 py-4 font-medium text-right">Total Amount</th>
                        <th className="px-6 py-4 font-medium">Status</th>
                        <th className="px-6 py-4"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {patient.invoices?.length > 0 ? (
                        patient.invoices.map((inv) => (
                          <tr key={inv.id} className="hover:bg-gray-50/50 transition">
                            <td className="px-6 py-4">
                              <span className="font-mono text-xs text-gray-700 bg-gray-100 px-2 py-1 rounded">{inv.id.slice(-8).toUpperCase()}</span>
                            </td>
                            <td className="px-6 py-4 text-gray-600">
                              {new Date(inv.createdAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 text-right font-medium text-gray-900">
                              ${parseFloat(inv.totalAmount).toFixed(2)}
                            </td>
                            <td className="px-6 py-4">
                              <Badge color={getStatusColor(inv.paymentStatus)}>{inv.paymentStatus}</Badge>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <Link
                                to={`/billing/invoices/${inv.id}`}
                                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition"
                              >
                                View Invoice
                              </Link>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" className="px-6 py-8 text-center text-gray-500">No invoices found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {showEditModal && (
        <EditModal
          patient={patient}
          onClose={() => setShowEditModal(false)}
          onSuccess={() => {
            setShowEditModal(false);
            fetchPatient();
          }}
        />
      )}
    </div>
  );
}
