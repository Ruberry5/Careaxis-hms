import { useState, useEffect } from "react";
import { apiGet, apiPost, apiPatch } from "../../utils/apiClient";

const TelemedicinePage = () => {
  const [activeTab, setActiveTab] = useState("Consultations");
  const [consultations, setConsultations] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    patientId: "",
    doctorId: "",
    scheduledAt: "",
    notes: "",
  });

  useEffect(() => {
    fetchConsultations();
    if (activeTab === "New Consultation") {
      fetchPatientsAndDoctors();
    }
  }, [activeTab]);

  const fetchConsultations = async () => {
    try {
      setLoading(true);
      const res = await apiGet("/telemedicine");
      setConsultations(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch consultations");
    } finally {
      setLoading(false);
    }
  };

  const fetchPatientsAndDoctors = async () => {
    try {
      const [patientsRes, doctorsRes] = await Promise.all([
        apiGet("/patients"),
        apiGet("/doctors")
      ]);
      setPatients(patientsRes.data);
      setDoctors(doctorsRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleJoin = async (id) => {
    try {
      const res = await apiPost(`/telemedicine/${id}/join`, {});
      window.open(res.data.roomUrl, "_blank");
      fetchConsultations();
    } catch (err) {
      alert("Failed to join consultation");
    }
  };

  const handleEnd = async (id) => {
    try {
      await apiPatch(`/telemedicine/${id}/end`, {});
      fetchConsultations();
    } catch (err) {
      alert("Failed to end consultation");
    }
  };

  const handleCancel = async (id) => {
    if(!window.confirm("Are you sure you want to cancel this consultation?")) return;
    try {
      await apiPatch(`/telemedicine/${id}/cancel`, {});
      fetchConsultations();
    } catch (err) {
      alert("Failed to cancel consultation");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiPost("/telemedicine", formData);
      setActiveTab("Consultations");
      setFormData({ patientId: "", doctorId: "", scheduledAt: "", notes: "" });
      fetchConsultations();
    } catch (err) {
      alert("Failed to create consultation");
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "SCHEDULED": return <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-bold">SCHEDULED</span>;
      case "ACTIVE": return <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-bold">ACTIVE</span>;
      case "COMPLETED": return <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-bold">COMPLETED</span>;
      case "CANCELLED": return <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-bold">CANCELLED</span>;
      default: return null;
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto font-sans text-[#1e3a5f]">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-[#1e3a5f]">Telemedicine</h1>
          <p className="text-slate-500 mt-2 font-medium">Virtual Consultations Management</p>
        </div>
      </div>

      <div className="flex space-x-4 border-b border-slate-200 mb-8">
        <button
          className={`pb-4 px-4 font-bold transition-all ${activeTab === "Consultations" ? "border-b-4 border-blue-500 text-blue-600" : "text-slate-400 hover:text-slate-600"}`}
          onClick={() => setActiveTab("Consultations")}
        >
          Consultations
        </button>
        <button
          className={`pb-4 px-4 font-bold transition-all ${activeTab === "New Consultation" ? "border-b-4 border-blue-500 text-blue-600" : "text-slate-400 hover:text-slate-600"}`}
          onClick={() => setActiveTab("New Consultation")}
        >
          New Consultation
        </button>
      </div>

      {activeTab === "Consultations" && (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-slate-500 font-medium">Loading consultations...</div>
          ) : error ? (
            <div className="p-8 text-center text-red-500 font-medium">{error}</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                  <th className="p-4 font-bold">Patient</th>
                  <th className="p-4 font-bold">Doctor</th>
                  <th className="p-4 font-bold">Scheduled At</th>
                  <th className="p-4 font-bold">Status</th>
                  <th className="p-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {consultations.length === 0 ? (
                  <tr><td colSpan="5" className="p-8 text-center text-slate-500 font-medium">No consultations found.</td></tr>
                ) : consultations.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-[#1e3a5f]">{c.patient.firstName} {c.patient.lastName}</div>
                      <div className="text-xs text-slate-500">{c.patient.mrn}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-[#1e3a5f]">Dr. {c.doctor.user.firstName} {c.doctor.user.lastName}</div>
                    </td>
                    <td className="p-4 font-medium text-slate-600">
                      {new Date(c.scheduledAt).toLocaleString()}
                    </td>
                    <td className="p-4">
                      {getStatusBadge(c.status)}
                    </td>
                    <td className="p-4 text-right space-x-2">
                      {(c.status === "SCHEDULED" || c.status === "ACTIVE") && (
                        <button onClick={() => handleJoin(c.id)} className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors">Join</button>
                      )}
                      {c.status === "ACTIVE" && (
                        <button onClick={() => handleEnd(c.id)} className="px-4 py-2 bg-slate-200 text-[#1e3a5f] rounded-xl text-sm font-bold hover:bg-slate-300 transition-colors">End</button>
                      )}
                      {c.status === "SCHEDULED" && (
                        <button onClick={() => handleCancel(c.id)} className="px-4 py-2 bg-red-50 text-red-600 rounded-xl text-sm font-bold hover:bg-red-100 transition-colors">Cancel</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === "New Consultation" && (
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 max-w-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Patient</label>
              <select required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-medium text-slate-700" value={formData.patientId} onChange={e => setFormData({...formData, patientId: e.target.value})}>
                <option value="">Select a patient...</option>
                {patients.map(p => (
                  <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.mrn})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Doctor</label>
              <select required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-medium text-slate-700" value={formData.doctorId} onChange={e => setFormData({...formData, doctorId: e.target.value})}>
                <option value="">Select a doctor...</option>
                {doctors.map(d => (
                  <option key={d.id} value={d.id}>Dr. {d.user.firstName} {d.user.lastName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Scheduled Date & Time</label>
              <input type="datetime-local" required className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-medium text-slate-700" value={formData.scheduledAt} onChange={e => setFormData({...formData, scheduledAt: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Notes (Optional)</label>
              <textarea className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-medium text-slate-700" rows="4" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} placeholder="Reason for consultation..."></textarea>
            </div>
            <button type="submit" className="w-full py-4 bg-[#1e3a5f] text-white rounded-2xl font-bold text-lg hover:bg-[#152a45] transition-colors shadow-lg shadow-[#1e3a5f]/20">
              Schedule Consultation
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default TelemedicinePage;
