import { useState, useEffect } from "react";
import { apiGet, apiPost, apiPatch } from "../../utils/apiClient";

const BedManagementPage = () => {
    const wardCodes = {
        'ward_icu': 'ICU',
        'ward_emg': 'EMG',
        'ward_ot': 'OT',
        'ward_mat': 'MAT',
        'ward_ped': 'PED',
        'ward_gen': 'GEN',
        'ward_ccu': 'CCU',
        'ward_nicu': 'NICU',
        'ward_orth': 'ORT',
        'ward_onco': 'ONC',
        'ward_pvt': 'PVT',
        'ward_cas': 'CAS',
    };
    // UI State
    const [activeTab, setActiveTab] = useState("overview");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Data State
    const [wards, setWards] = useState([]);
    const [wardBeds, setWardBeds] = useState({});
    const [admissions, setAdmissions] = useState([]);
    const [patients, setPatients] = useState([]);

    // Modal State
    const [showWardModal, setShowWardModal] = useState(false);
    const [showBedModal, setShowBedModal] = useState(false);
    const [showAdmitModal, setShowAdmitModal] = useState(false);
    const [selectedBed, setSelectedBed] = useState(null);

    // Form State
    const [wardForm, setWardForm] = useState({ name: "", floor: "", totalBeds: 0 });
    const [bedForm, setBedForm] = useState({ wardId: "", bedNumber: "" });
    const [admitForm, setAdmitForm] = useState({ patientId: "", reason: "", notes: "" });

    // Submitting States
    const [wardSubmitting, setWardSubmitting] = useState(false);
    const [bedSubmitting, setBedSubmitting] = useState(false);
    const [admitSubmitting, setAdmitSubmitting] = useState(false);

    // Fetchers
    const fetchWardsAndBeds = async () => {
        try {
            const res = await apiGet("/beds/wards");
            console.log("Wards API response:", res);
            const fetchedWards = res.data || [];
            console.log("Fetched wards:", fetchedWards);
            setWards(fetchedWards);

            // Fetch beds for each ward
            const bedsData = {};
            for (const w of fetchedWards) {
                const bRes = await apiGet(`/beds/wards/${w.id}/beds`);
                bedsData[w.id] = bRes.data || [];
            }
            setWardBeds(bedsData);
        } catch (err) {
            console.error("Wards fetch error:", err);
            setError("Failed to load wards and beds.");
        }
    };

    const fetchAdmissions = async () => {
        try {
            const res = await apiGet("/beds/admissions/active");
            setAdmissions(res.data || []);
        } catch (err) {
            console.error(err);
            setError("Failed to load admissions.");
        }
    };

    const fetchPatients = async () => {
        try {
            const res = await apiGet("/patients");
            setPatients(res.data || []);
        } catch (err) {
            console.error(err);
        }
    };

    const loadInitialData = async () => {
        setLoading(true);
        setError(null);
        await Promise.all([fetchWardsAndBeds(), fetchAdmissions(), fetchPatients()]);
        setLoading(false);
    };

    useEffect(() => {
        loadInitialData();
    }, []);

    // Handlers
    const handleAddWard = async (e) => {
        e.preventDefault();
        setWardSubmitting(true);
        try {
            await apiPost("/beds/wards", wardForm);
            setShowWardModal(false);
            setWardForm({ name: "", floor: "", totalBeds: 0 });
            await fetchWardsAndBeds();
        } catch (err) {
            alert(err.message || "Failed to add ward");
        } finally {
            setWardSubmitting(false);
        }
    };

    const handleAddBed = async (e) => {
        e.preventDefault();
        setBedSubmitting(true);
        try {
            await apiPost("/beds/beds", bedForm);
            setShowBedModal(false);
            setBedForm({ wardId: "", bedNumber: "" });
            await fetchWardsAndBeds();
        } catch (err) {
            alert(err.message || "Failed to add bed");
        } finally {
            setBedSubmitting(false);
        }
    };

    const handleAdmit = async (e) => {
        e.preventDefault();
        setAdmitSubmitting(true);
        try {
            await apiPost("/beds/admissions", {
                patientId: admitForm.patientId,
                bedId: selectedBed.id,
                reason: admitForm.reason,
                notes: admitForm.notes
            });
            setShowAdmitModal(false);
            setAdmitForm({ patientId: "", reason: "", notes: "" });
            await fetchWardsAndBeds();
            await fetchAdmissions();
        } catch (err) {
            alert(err.message || "Failed to admit patient");
        } finally {
            setAdmitSubmitting(false);
        }
    };

    const handleDischarge = async (id) => {
        if (!window.confirm("Discharge patient?")) return;
        try {
            await apiPatch(`/beds/admissions/${id}/discharge`);
            await fetchAdmissions();
            await fetchWardsAndBeds();
        } catch (err) {
            alert(err.message || "Failed to discharge patient");
        }
    };

    const openAdmitModal = (bed) => {
        if (bed.status === "AVAILABLE") {
            setSelectedBed(bed);
            setShowAdmitModal(true);
        } else if (bed.status === "OCCUPIED") {
            const patient = bed.admissions?.[0]?.patient;
            if (patient) {
                alert(`Bed ${bed.bedNumber} is occupied by ${patient.firstName} ${patient.lastName}`);
            } else {
                alert(`Bed ${bed.bedNumber} is occupied.`);
            }
        } else {
            alert(`Bed ${bed.bedNumber} is ${bed.status}`);
        }
    };

    const getBedColor = (status) => {
        switch (status) {
            case "AVAILABLE": return "bg-green-100 text-green-700 border-green-200 cursor-pointer hover:bg-green-200";
            case "OCCUPIED": return "bg-red-100 text-red-700 border-red-200 cursor-pointer hover:bg-red-200";
            case "RESERVED": return "bg-yellow-100 text-yellow-700 border-yellow-200";
            case "MAINTENANCE": return "bg-gray-100 text-gray-700 border-gray-200";
            default: return "bg-slate-100 text-slate-700 border-slate-200";
        }
    };

    if (loading) {
        return <div className="p-8 flex justify-center"><div className="animate-spin w-8 h-8 border-4 border-[#1e3a5f] border-t-transparent rounded-full"></div></div>;
    }

    return (
        <div className="p-8 max-w-7xl mx-auto font-sans">
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-4xl font-black text-slate-800 tracking-tighter">Facility Management</h1>
                    <p className="text-slate-400 mt-2 font-medium italic">Manage hospital wards, beds, and patient admissions.</p>
                </div>
                <div className="flex space-x-4">
                    <button onClick={() => setShowWardModal(true)} className="bg-slate-100 text-slate-700 px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all shadow-sm border border-slate-200">
                        Add Ward
                    </button>
                    <button onClick={() => setShowBedModal(true)} className="bg-[#1e3a5f] text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-[#152943] transition-all shadow-lg shadow-blue-900/20">
                        Add Bed
                    </button>
                </div>
            </div>

            {error && (
                <div className="mb-8 bg-red-50 text-red-600 px-6 py-4 rounded-2xl border border-red-100 text-sm font-medium">
                    {error}
                </div>
            )}

            {/* Tabs */}
            <div className="flex space-x-6 mb-8 border-b border-slate-100">
                <button 
                    onClick={() => setActiveTab("overview")}
                    className={`pb-4 px-2 text-sm font-black uppercase tracking-widest transition-all ${activeTab === "overview" ? "text-[#1e3a5f] border-b-2 border-[#1e3a5f]" : "text-slate-400 hover:text-slate-600"}`}
                >
                    Bed Overview
                </button>
                <button 
                    onClick={() => setActiveTab("admissions")}
                    className={`pb-4 px-2 text-sm font-black uppercase tracking-widest transition-all ${activeTab === "admissions" ? "text-[#1e3a5f] border-b-2 border-[#1e3a5f]" : "text-slate-400 hover:text-slate-600"}`}
                >
                    Active Admissions
                </button>
            </div>

            {/* TAB 1: OVERVIEW */}
            {activeTab === "overview" && (
                <div className="space-y-8">
                    {wards.length === 0 ? (
                        <div className="bg-white p-10 rounded-3xl border border-slate-100 text-center shadow-sm">
                            <p className="text-slate-400 font-medium">No wards configured yet.</p>
                        </div>
                    ) : (
                        wards.map(ward => (
                            <div key={ward.id} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/40">
                                <div className="flex justify-between items-end mb-6">
                                    <div>
                                        <h2 className="text-xl font-black text-[#1e3a5f]">{ward.name}</h2>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Floor: {ward.floor || "N/A"}</p>
                                    </div>
                                    <div className="text-xs font-bold text-slate-400">
                                        {(wardBeds[ward.id] || []).filter(b => b.status === "AVAILABLE").length} / {(wardBeds[ward.id] || []).length} Available
                                    </div>
                                </div>
                                <div className="grid grid-cols-5 md:grid-cols-10 gap-3">
                                    {(wardBeds[ward.id] || []).map(bed => (
                                        <div 
                                            key={bed.id} 
                                            onClick={() => openAdmitModal(bed)}
                                            className={`aspect-square rounded-xl border flex items-center justify-center font-black text-sm transition-all ${getBedColor(bed.status)}`}
                                            title={`Bed ${bed.bedNumber} - ${bed.status}`}
                                        >
                                            {bed.bedNumber}
                                        </div>
                                    ))}
                                    {(!wardBeds[ward.id] || wardBeds[ward.id].length === 0) && (
                                        <div className="col-span-full text-xs text-slate-400 italic">No beds in this ward.</div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* TAB 2: ADMISSIONS */}
            {activeTab === "admissions" && (
                <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Patient</th>
                                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Location</th>
                                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Admitted At</th>
                                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Reason</th>
                                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {admissions.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-8 text-center text-slate-400 text-sm font-medium">No active admissions.</td>
                                    </tr>
                                ) : (
                                    admissions.map(adm => (
                                        <tr key={adm.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-slate-700">{adm.patient?.firstName} {adm.patient?.lastName}</div>
                                                <div className="text-xs text-slate-400">{adm.patient?.mrn}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-slate-700">{adm.bed?.ward?.name}</div>
                                                <div className="text-xs text-slate-400">Bed {adm.bed?.bedNumber}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-medium text-slate-600">{new Date(adm.admittedAt).toLocaleDateString()}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-slate-600 truncate max-w-xs">{adm.reason || "N/A"}</div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button 
                                                    onClick={() => handleDischarge(adm.id)}
                                                    className="text-xs font-black uppercase tracking-widest text-blue-600 hover:text-blue-800 bg-blue-50 px-4 py-2 rounded-lg transition-colors"
                                                >
                                                    Discharge
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* WARD MODAL */}
            {showWardModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-[2rem] p-8 w-full max-w-md shadow-2xl relative">
                        <h2 className="text-2xl font-black text-[#1e3a5f] mb-6">Add New Ward</h2>
                        <form onSubmit={handleAddWard} className="space-y-4">
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Ward Name</label>
                                <input type="text" required value={wardForm.name} onChange={e => setWardForm({...wardForm, name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#1e3a5f] transition-all font-bold text-slate-700 mt-1" />
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Floor (Optional)</label>
                                <input type="text" value={wardForm.floor} onChange={e => setWardForm({...wardForm, floor: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#1e3a5f] transition-all font-bold text-slate-700 mt-1" />
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Total Beds Expected</label>
                                <input type="number" value={wardForm.totalBeds} onChange={e => setWardForm({...wardForm, totalBeds: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#1e3a5f] transition-all font-bold text-slate-700 mt-1" />
                            </div>
                            <div className="pt-4 flex space-x-3">
                                <button type="button" onClick={() => setShowWardModal(false)} className="flex-1 bg-slate-100 text-slate-600 py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all">Cancel</button>
                                <button type="submit" disabled={wardSubmitting} className="flex-1 bg-[#1e3a5f] text-white py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-[#152943] transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                                    {wardSubmitting ? "Saving..." : "Save"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* BED MODAL */}
            {showBedModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-[2rem] p-8 w-full max-w-md shadow-2xl relative">
                        <h2 className="text-2xl font-black text-[#1e3a5f] mb-6">Add New Bed</h2>
                        <form onSubmit={handleAddBed} className="space-y-4">
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Ward</label>
                                <select required value={bedForm.wardId} onChange={e => {
                                    const selectedWardId = e.target.value;
                                    const existingCount = wardBeds[selectedWardId]?.length || 0;
                                    const code = wardCodes[selectedWardId] || "BED";
                                    const autoNumber = String(existingCount + 1).padStart(3, "0");
                                    setBedForm({...bedForm, wardId: selectedWardId, bedNumber: `${code}-${autoNumber}`});
                                }} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#1e3a5f] transition-all font-bold text-slate-700 mt-1">
                                    <option value="">Select Ward</option>
                                    {wards.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Bed Number/ID</label>
                                <input type="text" required value={bedForm.bedNumber} onChange={e => setBedForm({...bedForm, bedNumber: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#1e3a5f] transition-all font-bold text-slate-700 mt-1" />
                            </div>
                            <div className="pt-4 flex space-x-3">
                                <button type="button" onClick={() => setShowBedModal(false)} className="flex-1 bg-slate-100 text-slate-600 py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all">Cancel</button>
                                <button type="submit" disabled={bedSubmitting} className="flex-1 bg-[#1e3a5f] text-white py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-[#152943] transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                                    {bedSubmitting ? "Saving..." : "Save"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ADMIT MODAL */}
            {showAdmitModal && selectedBed && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-[2rem] p-8 w-full max-w-md shadow-2xl relative">
                        <h2 className="text-2xl font-black text-[#1e3a5f] mb-2">Admit Patient</h2>
                        <p className="text-sm font-medium text-slate-500 mb-6">Assigning to Bed {selectedBed.bedNumber}</p>
                        <form onSubmit={handleAdmit} className="space-y-4">
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Patient</label>
                                <select required value={admitForm.patientId} onChange={e => setAdmitForm({...admitForm, patientId: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#1e3a5f] transition-all font-bold text-slate-700 mt-1">
                                    <option value="">Select Patient</option>
                                    {patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.mrn})</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Reason for Admission</label>
                                <input type="text" required value={admitForm.reason} onChange={e => setAdmitForm({...admitForm, reason: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#1e3a5f] transition-all font-bold text-slate-700 mt-1" />
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Notes (Optional)</label>
                                <textarea rows="3" value={admitForm.notes} onChange={e => setAdmitForm({...admitForm, notes: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#1e3a5f] transition-all font-medium text-slate-600 mt-1"></textarea>
                            </div>
                            <div className="pt-4 flex space-x-3">
                                <button type="button" onClick={() => setShowAdmitModal(false)} className="flex-1 bg-slate-100 text-slate-600 py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all">Cancel</button>
                                <button type="submit" disabled={admitSubmitting} className="flex-1 bg-[#1e3a5f] text-white py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-[#152943] transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                                    {admitSubmitting ? "Admitting..." : "Admit"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BedManagementPage;
