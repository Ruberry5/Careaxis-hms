import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiPost } from "../../utils/apiClient";

const NewPatientPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    gender: "",
    email: "",
    phone: "",
    address: "",
    bloodGroup: "",
    allergies: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    mrn: `MRN-${Math.floor(100000 + Math.random() * 900000)}`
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
      navigate("/patients");
    } catch (err) {
      setApiError(err.message || "Failed to register patient");
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Register New Patient</h1>
        <p className="text-slate-500 text-sm mt-1">Enter patient details to create a new medical record</p>
      </div>

      {apiError && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 text-sm">
          {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8 bg-white p-8 rounded-xl shadow-sm border border-slate-100">
        {/* SECTION 1 - Personal Information */}
        <section>
          <h2 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">1. Personal Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">First Name</label>
              <input required name="firstName" value={form.firstName} onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-[#1e3a5f] outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Last Name</label>
              <input required name="lastName" value={form.lastName} onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-[#1e3a5f] outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Date of Birth</label>
              <input type="date" required name="dateOfBirth" value={form.dateOfBirth} onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-[#1e3a5f] outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Gender</label>
              <select required name="gender" value={form.gender} onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-[#1e3a5f] outline-none transition-all">
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-[#1e3a5f] outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Phone</label>
              <input type="tel" name="phone" value={form.phone} onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-[#1e3a5f] outline-none transition-all" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-slate-700 mb-1">Address</label>
              <input type="text" name="address" value={form.address} onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-[#1e3a5f] outline-none transition-all" />
            </div>
          </div>
        </section>

        {/* SECTION 2 - Medical Information */}
        <section>
          <h2 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">2. Medical Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-slate-700 mb-1">Blood Group</label>
              <select name="bloodGroup" value={form.bloodGroup} onChange={handleChange} className="w-full md:w-1/2 px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-[#1e3a5f] outline-none transition-all">
                <option value="">Unknown</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-slate-700 mb-1">Allergies</label>
              <textarea name="allergies" value={form.allergies} onChange={handleChange} rows="2" className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-[#1e3a5f] outline-none transition-all" placeholder="List any known allergies..."></textarea>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Emergency Contact Name</label>
              <input type="text" name="emergencyContactName" value={form.emergencyContactName} onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-[#1e3a5f] outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Emergency Contact Phone</label>
              <input type="tel" name="emergencyContactPhone" value={form.emergencyContactPhone} onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-[#1e3a5f] outline-none transition-all" />
            </div>
          </div>
        </section>

        {/* SECTION 3 - Identity */}
        <section>
          <h2 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">3. Identity</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">MRN (Medical Record Number)</label>
              <input required type="text" name="mrn" value={form.mrn} onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1e3a5f] focus:border-[#1e3a5f] outline-none transition-all font-mono" />
              <p className="text-xs text-slate-400 mt-1">Auto-generated, but can be manually overridden if needed.</p>
            </div>
          </div>
        </section>

        {/* Action Buttons */}
        <div className="flex justify-end gap-4 pt-4 border-t">
          <button type="button" onClick={() => navigate("/patients")} className="px-6 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-bold hover:bg-slate-50 transition-all">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="px-6 py-2.5 bg-[#1e3a5f] hover:bg-[#152943] text-white rounded-xl font-bold shadow-lg transition-all disabled:opacity-50 flex items-center space-x-2">
            {submitting ? "Saving..." : "Save Patient Record"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default NewPatientPage;
