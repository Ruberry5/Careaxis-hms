import { useState, useEffect, useMemo } from "react";
import { apiGet, apiPost, apiPatch } from "../../utils/apiClient";

const LabManagementPage = () => {
    // UI State
    const [activeTab, setActiveTab] = useState("orders");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Data State
    const [orders, setOrders] = useState([]);
    const [tests, setTests] = useState([]);
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);

    // Modal & Form State
    const [showResultsModal, setShowResultsModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [resultsForm, setResultsForm] = useState({});
    const [isSavingResults, setIsSavingResults] = useState(false);

    // New Order Form State
    const [newOrderForm, setNewOrderForm] = useState({
        patientId: "",
        doctorId: "",
        notes: "",
        testIds: []
    });
    const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

    // Search
    const [testSearch, setTestSearch] = useState("");

    // Fetchers
    const fetchOrders = async () => {
        try {
            const res = await apiGet("/lab/orders");
            setOrders(res.data || []);
        } catch (err) {
            console.error("Failed to fetch lab orders", err);
        }
    };

    const fetchTests = async () => {
        try {
            const res = await apiGet("/lab/tests");
            setTests(res.data || []);
        } catch (err) {
            console.error("Failed to fetch lab tests", err);
        }
    };

    const fetchPatientsAndDoctors = async () => {
        try {
            const [pRes, dRes] = await Promise.all([
                apiGet("/patients"),
                apiGet("/doctors")
            ]);
            setPatients(pRes.data || []);
            setDoctors(dRes.data || []);
        } catch (err) {
            console.error("Failed to fetch patients or doctors", err);
        }
    };

    const loadInitialData = async () => {
        setLoading(true);
        await Promise.all([fetchOrders(), fetchTests(), fetchPatientsAndDoctors()]);
        setLoading(false);
    };

    useEffect(() => {
        loadInitialData();
    }, []);

    // Handlers
    const handleTestToggle = (testId) => {
        setNewOrderForm(prev => {
            const current = prev.testIds;
            if (current.includes(testId)) {
                return { ...prev, testIds: current.filter(id => id !== testId) };
            } else {
                return { ...prev, testIds: [...current, testId] };
            }
        });
    };

    const handleCreateOrder = async (e) => {
        e.preventDefault();
        if (newOrderForm.testIds.length === 0) {
            alert("Please select at least one test.");
            return;
        }

        setIsSubmittingOrder(true);
        try {
            await apiPost("/lab/orders", newOrderForm);
            setNewOrderForm({ patientId: "", doctorId: "", notes: "", testIds: [] });
            await fetchOrders();
            setActiveTab("orders");
        } catch (err) {
            alert(err.message || "Failed to create lab order");
        } finally {
            setIsSubmittingOrder(false);
        }
    };

    const openResultsModal = (order) => {
        setSelectedOrder(order);
        // Initialize results form
        const initialForm = {};
        order.items.forEach(item => {
            initialForm[item.id] = {
                result: item.result || "",
                unit: item.unit || "",
                referenceRange: item.referenceRange || "",
                isAbnormal: item.isAbnormal || false
            };
        });
        setResultsForm(initialForm);
        setShowResultsModal(true);
    };

    const handleResultChange = (itemId, field, value) => {
        setResultsForm(prev => ({
            ...prev,
            [itemId]: {
                ...prev[itemId],
                [field]: value
            }
        }));
    };

    const handleSaveResults = async () => {
        setIsSavingResults(true);
        try {
            // Only save items that have at least a result entered and were not already saved
            const promises = [];
            for (const item of selectedOrder.items) {
                const formData = resultsForm[item.id];
                // if it wasn't entered before, but now has a result, save it
                if (formData.result && !item.result) {
                    promises.push(
                        apiPatch(`/lab/orders/${selectedOrder.id}/items/${item.id}/result`, formData)
                    );
                }
            }
            if (promises.length === 0) {
                alert("No new results to save.");
                setIsSavingResults(false);
                return;
            }
            await Promise.all(promises);
            setShowResultsModal(false);
            await fetchOrders();
        } catch (err) {
            alert(err.message || "Failed to save results");
        } finally {
            setIsSavingResults(false);
        }
    };

    // Derived Data
    const testsByCategory = useMemo(() => {
        const groups = {};
        tests.forEach(test => {
            if (!groups[test.category]) groups[test.category] = [];
            groups[test.category].push(test);
        });
        return groups;
    }, [tests]);

    const filteredTests = useMemo(() => {
        if (!testSearch) return tests;
        const lower = testSearch.toLowerCase();
        return tests.filter(t => t.name.toLowerCase().includes(lower) || t.code.toLowerCase().includes(lower));
    }, [tests, testSearch]);

    const filteredTestsByCategory = useMemo(() => {
        const groups = {};
        filteredTests.forEach(test => {
            if (!groups[test.category]) groups[test.category] = [];
            groups[test.category].push(test);
        });
        return groups;
    }, [filteredTests]);

    const getStatusColor = (status) => {
        switch (status) {
            case 'PENDING': return 'bg-yellow-100 text-yellow-700';
            case 'IN_PROGRESS': return 'bg-blue-100 text-blue-700';
            case 'COMPLETED': return 'bg-green-100 text-green-700';
            case 'CANCELLED': return 'bg-gray-100 text-gray-700';
            default: return 'bg-slate-100 text-slate-700';
        }
    };

    if (loading) {
        return <div className="p-8 flex justify-center"><div className="animate-spin w-8 h-8 border-4 border-[#1e3a5f] border-t-transparent rounded-full"></div></div>;
    }

    return (
        <div className="p-8 max-w-7xl mx-auto font-sans">
            <div className="mb-10">
                <h1 className="text-4xl font-black text-[#1e3a5f] tracking-tighter">Laboratory</h1>
                <p className="text-slate-400 mt-2 font-medium">Manage lab orders, results, and test catalog.</p>
            </div>

            {/* Tabs */}
            <div className="flex space-x-6 mb-8 border-b border-slate-100">
                <button 
                    onClick={() => setActiveTab("orders")}
                    className={`pb-4 px-2 text-sm font-black uppercase tracking-widest transition-all ${activeTab === "orders" ? "text-[#1e3a5f] border-b-2 border-[#1e3a5f]" : "text-slate-400 hover:text-slate-600"}`}
                >
                    Lab Orders
                </button>
                <button 
                    onClick={() => setActiveTab("new_order")}
                    className={`pb-4 px-2 text-sm font-black uppercase tracking-widest transition-all ${activeTab === "new_order" ? "text-[#1e3a5f] border-b-2 border-[#1e3a5f]" : "text-slate-400 hover:text-slate-600"}`}
                >
                    New Order
                </button>
                <button 
                    onClick={() => setActiveTab("catalog")}
                    className={`pb-4 px-2 text-sm font-black uppercase tracking-widest transition-all ${activeTab === "catalog" ? "text-[#1e3a5f] border-b-2 border-[#1e3a5f]" : "text-slate-400 hover:text-slate-600"}`}
                >
                    Test Catalog
                </button>
            </div>

            {/* TAB: LAB ORDERS */}
            {activeTab === "orders" && (
                <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Patient</th>
                                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Doctor</th>
                                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Tests</th>
                                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
                                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Ordered</th>
                                    <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {orders.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-8 text-center text-slate-400 text-sm font-medium">No lab orders found.</td>
                                    </tr>
                                ) : (
                                    orders.map(order => (
                                        <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-slate-700">{order.patient?.firstName} {order.patient?.lastName}</div>
                                                <div className="text-xs text-slate-400">{order.patient?.mrn}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-bold text-slate-700">Dr. {order.doctor?.user?.firstName} {order.doctor?.user?.lastName}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-wrap gap-1">
                                                    {order.items.map(item => (
                                                        <span key={item.id} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded font-bold">
                                                            {item.labTest?.code}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${getStatusColor(order.status)}`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm font-medium text-slate-600">
                                                {new Date(order.orderedAt).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button 
                                                    onClick={() => openResultsModal(order)}
                                                    className="text-xs font-black uppercase tracking-widest text-blue-600 hover:text-blue-800 bg-blue-50 px-4 py-2 rounded-lg transition-colors"
                                                >
                                                    View Results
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

            {/* TAB: NEW ORDER */}
            {activeTab === "new_order" && (
                <div className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/40 border border-slate-100">
                    <form onSubmit={handleCreateOrder} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Patient</label>
                                <select required value={newOrderForm.patientId} onChange={e => setNewOrderForm({...newOrderForm, patientId: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#1e3a5f] transition-all font-bold text-slate-700 mt-1">
                                    <option value="">Select Patient</option>
                                    {patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.mrn})</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Ordering Doctor</label>
                                <select required value={newOrderForm.doctorId} onChange={e => setNewOrderForm({...newOrderForm, doctorId: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#1e3a5f] transition-all font-bold text-slate-700 mt-1">
                                    <option value="">Select Doctor</option>
                                    {doctors.map(d => <option key={d.id} value={d.id}>Dr. {d.user?.firstName} {d.user?.lastName}</option>)}
                                </select>
                            </div>
                        </div>
                        
                        <div>
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4 mb-2 block">Select Tests</label>
                            {Object.entries(testsByCategory).map(([category, catTests]) => (
                                <div key={category} className="mb-4">
                                    <h4 className="text-xs font-bold text-slate-500 mb-2 uppercase">{category}</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                        {catTests.map(test => (
                                            <label key={test.id} className={`flex items-start space-x-3 p-3 rounded-xl border cursor-pointer transition-colors ${newOrderForm.testIds.includes(test.id) ? 'bg-blue-50 border-blue-200' : 'bg-white border-slate-200 hover:bg-slate-50'}`}>
                                                <input 
                                                    type="checkbox" 
                                                    checked={newOrderForm.testIds.includes(test.id)} 
                                                    onChange={() => handleTestToggle(test.id)}
                                                    className="mt-1"
                                                />
                                                <div>
                                                    <div className="text-sm font-bold text-slate-700">{test.name}</div>
                                                    <div className="text-xs text-slate-400">{test.code} • KSH {Number(test.price).toLocaleString()}</div>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div>
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Clinical Notes (Optional)</label>
                            <textarea rows="3" value={newOrderForm.notes} onChange={e => setNewOrderForm({...newOrderForm, notes: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#1e3a5f] transition-all font-medium text-slate-600 mt-1"></textarea>
                        </div>

                        <div className="flex justify-end pt-4">
                            <button type="submit" disabled={isSubmittingOrder} className="bg-[#1e3a5f] text-white px-8 py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-[#152943] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-900/20">
                                {isSubmittingOrder ? "Submitting..." : "Submit Order"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* TAB: TEST CATALOG */}
            {activeTab === "catalog" && (
                <div className="space-y-6">
                    <input 
                        type="text" 
                        placeholder="Search tests by name or code..." 
                        value={testSearch}
                        onChange={e => setTestSearch(e.target.value)}
                        className="w-full max-w-md bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#1e3a5f] transition-all font-bold text-slate-700 shadow-sm"
                    />

                    {Object.entries(filteredTestsByCategory).length === 0 ? (
                        <div className="text-slate-400 font-medium">No tests found.</div>
                    ) : (
                        Object.entries(filteredTestsByCategory).map(([category, catTests]) => (
                            <div key={category} className="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden mb-8">
                                <div className="bg-slate-50 px-6 py-4 border-b border-slate-100">
                                    <h3 className="text-sm font-black text-[#1e3a5f] uppercase tracking-widest">{category}</h3>
                                </div>
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-white border-b border-slate-50">
                                            <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400">Code</th>
                                            <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400">Test Name</th>
                                            <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400">Price (KSH)</th>
                                            <th className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400">Turnaround</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {catTests.map(test => (
                                            <tr key={test.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="px-6 py-3 text-sm font-bold text-slate-600">{test.code}</td>
                                                <td className="px-6 py-3 text-sm font-bold text-[#1e3a5f]">{test.name}</td>
                                                <td className="px-6 py-3 text-sm font-medium text-slate-500">{Number(test.price).toLocaleString()}</td>
                                                <td className="px-6 py-3 text-sm font-medium text-slate-500">{test.turnaroundHours} hrs</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* ENTER RESULTS MODAL */}
            {showResultsModal && selectedOrder && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-[2rem] p-8 w-full max-w-4xl shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h2 className="text-2xl font-black text-[#1e3a5f]">Lab Results</h2>
                                <p className="text-sm font-bold text-slate-400 mt-1">
                                    Patient: {selectedOrder.patient?.firstName} {selectedOrder.patient?.lastName} • Order #{selectedOrder.id.slice(-6)}
                                </p>
                            </div>
                            <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full ${getStatusColor(selectedOrder.status)}`}>
                                {selectedOrder.status}
                            </span>
                        </div>

                        <div className="space-y-4 mb-8">
                            {selectedOrder.items.map(item => (
                                <div key={item.id} className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                                    <div className="flex justify-between items-center mb-3">
                                        <h4 className="text-sm font-bold text-slate-800">{item.labTest?.name} <span className="text-slate-400">({item.labTest?.code})</span></h4>
                                        {item.result && (
                                            <span className="text-[10px] bg-green-100 text-green-700 px-2 py-1 rounded font-black uppercase tracking-widest">Result Entered</span>
                                        )}
                                    </div>
                                    
                                    {!item.result ? (
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            <div>
                                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-2">Result</label>
                                                <input type="text" value={resultsForm[item.id]?.result || ""} onChange={e => handleResultChange(item.id, 'result', e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-[#1e3a5f] font-bold text-slate-700 mt-1 transition-all" />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-2">Unit</label>
                                                <input type="text" value={resultsForm[item.id]?.unit || ""} onChange={e => handleResultChange(item.id, 'unit', e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-[#1e3a5f] font-bold text-slate-700 mt-1 transition-all" />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-2">Ref Range</label>
                                                <input type="text" value={resultsForm[item.id]?.referenceRange || ""} onChange={e => handleResultChange(item.id, 'referenceRange', e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-[#1e3a5f] font-bold text-slate-700 mt-1 transition-all" />
                                            </div>
                                            <div className="flex flex-col justify-center pt-5">
                                                <label className="flex items-center space-x-2 cursor-pointer bg-white px-3 py-2 border border-slate-200 rounded-lg">
                                                    <input type="checkbox" checked={resultsForm[item.id]?.isAbnormal || false} onChange={e => handleResultChange(item.id, 'isAbnormal', e.target.checked)} className="w-4 h-4 accent-red-500" />
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-red-500">Abnormal</span>
                                                </label>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm bg-white p-3 rounded-lg border border-slate-100">
                                            <div><span className="text-slate-400 text-[10px] font-black uppercase tracking-widest block mb-1">Result</span><span className={`font-bold ${item.isAbnormal ? 'text-red-600' : 'text-slate-700'}`}>{item.result}</span></div>
                                            <div><span className="text-slate-400 text-[10px] font-black uppercase tracking-widest block mb-1">Unit</span><span className="font-bold text-slate-700">{item.unit || '-'}</span></div>
                                            <div><span className="text-slate-400 text-[10px] font-black uppercase tracking-widest block mb-1">Ref Range</span><span className="font-bold text-slate-700">{item.referenceRange || '-'}</span></div>
                                            <div><span className="text-slate-400 text-[10px] font-black uppercase tracking-widest block mb-1">Flag</span><span className="font-bold text-slate-700">{item.isAbnormal ? <span className="text-red-500">ABNORMAL</span> : 'NORMAL'}</span></div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        <div className="flex space-x-4 justify-end pt-4 border-t border-slate-100">
                            <button type="button" onClick={() => setShowResultsModal(false)} className="bg-slate-100 text-slate-600 px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all">Close</button>
                            {selectedOrder.status !== "COMPLETED" && (
                                <button type="button" onClick={handleSaveResults} disabled={isSavingResults} className="bg-[#1e3a5f] text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-[#152943] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-900/20">
                                    {isSavingResults ? "Saving..." : "Save Entered Results"}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LabManagementPage;
