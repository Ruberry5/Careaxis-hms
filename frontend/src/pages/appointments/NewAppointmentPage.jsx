import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiGet, apiPost } from "../../utils/apiClient";

const NewAppointmentPage = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [error, setError] = useState(null);
    
    // Form State
    const [formData, setFormData] = useState({
        patientId: "",
        doctorId: "",
        date: "",
        startTime: "",
        endTime: "",
        reason: "",
        notes: ""
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [patientsResp, doctorsResp] = await Promise.all([
                    apiGet("/patients"),
                    apiGet("/doctors")
                ]);
                setPatients(patientsResp.data || []);
                setDoctors(doctorsResp.data || []);
            } catch (err) {
                console.error("Failed to load clinical resources:", err);
            }
        };
        fetchData();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        
        // Validation: end time must be after start time
        if (formData.startTime >= formData.endTime) {
            setError("End time must be after start time");
            return;
        }

        setLoading(true);
        try {
            const scheduledStart = new Date(`${formData.date}T${formData.startTime}:00`).toISOString();
            const scheduledEnd = new Date(`${formData.date}T${formData.endTime}:00`).toISOString();

            await apiPost("/appointments", {
                patientId: formData.patientId,
                doctorId: formData.doctorId,
                scheduledStart,
                scheduledEnd,
                reason: formData.reason,
                notes: formData.notes
            });
            navigate("/appointments");
        } catch (err) {
            setError(err.message || "Failed to schedule appointment");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto font-sans">
            <div className="mb-10 text-center">
                <h1 className="text-4xl font-black text-slate-800 tracking-tighter">Schedule Clinical Visit</h1>
                <p className="text-slate-400 mt-2 font-medium italic">Create a new appointment record in the CareAxis system.</p>
            </div>

            {error && (
                <div className="mb-8 bg-red-50 border border-red-100 text-red-600 px-6 py-4 rounded-2xl shadow-sm text-sm font-medium animate-pulse">
                    {error}
                </div>
            )}

            <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 p-12 relative overflow-hidden">
                <form onSubmit={handleSubmit} className="space-y-10 relative z-10">
                    
                    {/* SECTION 1 - Patient & Doctor */}
                    <div className="space-y-6">
                        <h3 className="text-xs font-black uppercase tracking-widest text-[#1e3a5f] border-b border-slate-100 pb-2">1. Patient & Doctor</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Patient Profile</label>
                                <select 
                                    required
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 outline-none focus:border-[#1e3a5f] transition-all font-bold text-slate-700"
                                    value={formData.patientId}
                                    onChange={(e) => setFormData({...formData, patientId: e.target.value})}
                                >
                                    <option value="">Select Patient</option>
                                    {patients.map(p => (
                                        <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Assigned Practitioner</label>
                                <select 
                                    required
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 outline-none focus:border-[#1e3a5f] transition-all font-bold text-slate-700"
                                    value={formData.doctorId}
                                    onChange={(e) => setFormData({...formData, doctorId: e.target.value})}
                                >
                                    <option value="">Select Doctor</option>
                                    {doctors.map(d => (
                                        <option key={d.id} value={d.id}>
                                            Dr. {d.user?.firstName} {d.user?.lastName} {d.specialization ? `- ${d.specialization}` : ""}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* SECTION 2 - Schedule */}
                    <div className="space-y-6">
                        <h3 className="text-xs font-black uppercase tracking-widest text-[#1e3a5f] border-b border-slate-100 pb-2">2. Schedule</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Date</label>
                                <input 
                                    type="date"
                                    required
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 outline-none focus:border-[#1e3a5f] transition-all font-bold text-slate-700"
                                    value={formData.date}
                                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Start Time</label>
                                <input 
                                    type="time"
                                    required
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 outline-none focus:border-[#1e3a5f] transition-all font-bold text-slate-700"
                                    value={formData.startTime}
                                    onChange={(e) => setFormData({...formData, startTime: e.target.value})}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">End Time</label>
                                <input 
                                    type="time"
                                    required
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 outline-none focus:border-[#1e3a5f] transition-all font-bold text-slate-700"
                                    value={formData.endTime}
                                    onChange={(e) => setFormData({...formData, endTime: e.target.value})}
                                />
                            </div>
                        </div>
                    </div>

                    {/* SECTION 3 - Details */}
                    <div className="space-y-6">
                        <h3 className="text-xs font-black uppercase tracking-widest text-[#1e3a5f] border-b border-slate-100 pb-2">3. Details</h3>
                        <div className="grid grid-cols-1 gap-8">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Reason for Visit</label>
                                <input 
                                    type="text"
                                    required
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 outline-none focus:border-[#1e3a5f] transition-all font-bold text-slate-700"
                                    placeholder="Brief reason for the appointment"
                                    value={formData.reason}
                                    onChange={(e) => setFormData({...formData, reason: e.target.value})}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Additional Notes (Optional)</label>
                                <textarea 
                                    rows="3"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-3xl px-6 py-4 outline-none focus:border-[#1e3a5f] transition-all font-medium text-slate-600"
                                    placeholder="Any additional details or instructions..."
                                    value={formData.notes}
                                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                                ></textarea>
                            </div>
                        </div>
                    </div>

                    <div className="pt-6 flex items-center space-x-4">
                        <button 
                            type="button"
                            onClick={() => navigate("/appointments")}
                            className="w-1/3 bg-slate-100 text-slate-600 py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-slate-200 transition-all flex items-center justify-center"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit"
                            disabled={loading}
                            className="w-2/3 bg-[#1e3a5f] text-white py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-blue-900/40 hover:bg-[#152943] active:scale-[0.99] transition-all flex items-center justify-center space-x-3"
                        >
                            {loading ? (
                                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <span>Schedule Appointment</span>
                            )}
                        </button>
                    </div>
                </form>

                {/* Decorative Background */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-bl-[10rem] -z-0 opacity-50 pointer-events-none"></div>
            </div>
        </div>
    );
};

export default NewAppointmentPage;
