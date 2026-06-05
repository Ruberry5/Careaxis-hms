import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { apiGet, apiPost } from "../../utils/apiClient";

const InvoicesPage = () => {
    // Data State
    const [invoices, setInvoices] = useState([]);
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);

    // UI State
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [searchQuery, setSearchQuery] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form State
    const [form, setForm] = useState({
        patientId: "",
        description: "",
        taxAmount: 0,
        discountAmount: 0,
        items: []
    });

    // Fetchers
    const loadData = async () => {
        setLoading(true);
        try {
            const [invRes, patRes] = await Promise.all([
                apiGet("/billing/invoices"),
                apiGet("/patients")
            ]);
            setInvoices(invRes.data?.data || invRes.data || []);
            setPatients(patRes.data || []);
        } catch (error) {
            console.error("Failed to load invoices", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // Derived Data
    const displayInvoices = useMemo(() => {
        let filtered = invoices;
        if (statusFilter !== "ALL") {
            filtered = filtered.filter(inv => inv.paymentStatus === statusFilter);
        }
        if (searchQuery.trim() !== "") {
            const lowerQuery = searchQuery.toLowerCase();
            filtered = filtered.filter(inv => {
                const fullName = `${inv.patient?.firstName} ${inv.patient?.lastName}`.toLowerCase();
                return fullName.includes(lowerQuery);
            });
        }
        return filtered;
    }, [invoices, statusFilter, searchQuery]);

    const totalRevenue = invoices
        .filter(inv => inv.paymentStatus === "PAID")
        .reduce((sum, inv) => sum + Number(inv.totalAmount), 0);

    const unpaidCount = invoices.filter(inv => inv.paymentStatus === "UNPAID").length;
    const partialCount = invoices.filter(inv => inv.paymentStatus === "PARTIAL").length;

    // Form Handlers
    const handleAddItem = () => {
        setForm(prev => ({
            ...prev,
            items: [...prev.items, { description: "", quantity: 1, unitPrice: 0, amount: 0 }]
        }));
    };

    const handleRemoveItem = (index) => {
        setForm(prev => {
            const newItems = [...prev.items];
            newItems.splice(index, 1);
            return { ...prev, items: newItems };
        });
    };

    const handleItemChange = (index, field, value) => {
        setForm(prev => {
            const newItems = [...prev.items];
            const item = { ...newItems[index] };
            item[field] = value;
            if (field === "quantity" || field === "unitPrice") {
                item.amount = Number(item.quantity) * Number(item.unitPrice);
            }
            newItems[index] = item;
            return { ...prev, items: newItems };
        });
    };

    const calculateTotals = () => {
        const subtotal = form.items.reduce((sum, item) => sum + Number(item.amount || 0), 0);
        const tax = Number(form.taxAmount || 0);
        const discount = Number(form.discountAmount || 0);
        const total = subtotal + tax - discount;
        return { subtotal, total };
    };

    const { subtotal, total: totalAmount } = calculateTotals();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.items.length === 0) {
            alert("Please add at least one line item.");
            return;
        }

        setIsSubmitting(true);
        try {
            const payload = {
                patientId: form.patientId,
                description: form.description,
                subtotal,
                taxAmount: Number(form.taxAmount),
                discountAmount: Number(form.discountAmount),
                totalAmount,
                paymentStatus: "UNPAID",
                items: form.items.map(item => ({
                    description: item.description,
                    quantity: Number(item.quantity),
                    unitPrice: Number(item.unitPrice),
                    amount: Number(item.amount)
                }))
            };
            await apiPost("/billing/invoices", payload);
            setShowModal(false);
            setForm({ patientId: "", description: "", taxAmount: 0, discountAmount: 0, items: [] });
            loadData();
        } catch (error) {
            alert(error.message || "Failed to create invoice");
        } finally {
            setIsSubmitting(false);
        }
    };

    const statusColors = {
        PAID: "bg-emerald-100 text-emerald-700 border-emerald-200",
        PARTIAL: "bg-amber-100 text-amber-700 border-amber-200",
        UNPAID: "bg-red-100 text-red-700 border-red-200",
    };

    if (loading) {
        return <div className="p-8 flex justify-center"><div className="animate-spin w-8 h-8 border-4 border-[#1e3a5f] border-t-transparent rounded-full"></div></div>;
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto p-8 font-sans">
            {/* Header & KPIs */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div>
                    <h1 className="text-4xl font-black text-[#1e3a5f] tracking-tighter">Billing & Revenue</h1>
                    <p className="text-slate-400 mt-2 font-medium">Manage patient invoices and financial records</p>
                </div>
                <button 
                    onClick={() => setShowModal(true)}
                    className="bg-[#1e3a5f] text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-[#152943] transition-all shadow-lg shadow-blue-900/20 whitespace-nowrap"
                >
                    + New Invoice
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-3xl shadow-sm">
                    <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-2">Total Revenue</p>
                    <h3 className="text-3xl font-black text-emerald-800">KSH {totalRevenue.toLocaleString()}</h3>
                </div>
                <div className="bg-red-50 border border-red-100 p-6 rounded-3xl shadow-sm">
                    <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-2">Unpaid Invoices</p>
                    <h3 className="text-3xl font-black text-red-800">{unpaidCount}</h3>
                </div>
                <div className="bg-amber-50 border border-amber-100 p-6 rounded-3xl shadow-sm">
                    <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-2">Partial Invoices</p>
                    <h3 className="text-3xl font-black text-amber-800">{partialCount}</h3>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-6 rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                    {["ALL", "PAID", "PARTIAL", "UNPAID"].map((status) => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={`px-5 py-2.5 rounded-xl text-xs font-black tracking-widest uppercase transition-all ${
                                statusFilter === status
                                    ? "bg-[#1e3a5f] text-white shadow-md shadow-blue-900/20"
                                    : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                            }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
                <div className="w-full md:w-auto">
                    <input 
                        type="text" 
                        placeholder="Search patient name..." 
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full md:w-72 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#1e3a5f] font-bold text-slate-700 transition-all"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Invoice #</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Patient</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Date Issued</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Total (KSH)</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Paid (KSH)</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Balance</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {displayInvoices.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="px-6 py-8 text-center text-slate-400 text-sm font-medium">No invoices found.</td>
                                </tr>
                            ) : (
                                displayInvoices.map((inv) => {
                                    const totalPaid = inv.totalPayments || 0;
                                    const balance = Number(inv.totalAmount) - totalPaid;
                                    return (
                                        <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4 font-mono text-xs text-slate-500 font-bold uppercase">
                                                {inv.id.slice(-8)}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-bold text-slate-800">{inv.patient?.firstName} {inv.patient?.lastName}</div>
                                            </td>
                                            <td className="px-6 py-4 text-sm font-medium text-slate-500">
                                                {new Date(inv.issuedAt || inv.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-black text-[#1e3a5f]">{Number(inv.totalAmount).toLocaleString()}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-bold text-emerald-600">{totalPaid.toLocaleString()}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-bold text-red-600">{balance.toLocaleString()}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase ${statusColors[inv.paymentStatus]}`}>
                                                    {inv.paymentStatus}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <Link 
                                                    to={`/billing/invoices/${inv.id}`}
                                                    className="text-xs font-black uppercase tracking-widest text-blue-600 hover:text-blue-800 bg-blue-50 px-4 py-2 rounded-lg transition-colors"
                                                >
                                                    View
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* MODAL */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-[2rem] p-8 w-full max-w-4xl shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar">
                        <h2 className="text-2xl font-black text-[#1e3a5f] mb-6">Create New Invoice</h2>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Patient</label>
                                    <select required value={form.patientId} onChange={e => setForm({...form, patientId: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#1e3a5f] font-bold text-slate-700 mt-1 transition-all">
                                        <option value="">Select Patient</option>
                                        {patients.map(p => (
                                            <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.mrn})</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Description / Title (Optional)</label>
                                    <input type="text" value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#1e3a5f] font-bold text-slate-700 mt-1 transition-all" />
                                </div>
                            </div>

                            <div className="border border-slate-100 rounded-2xl overflow-hidden">
                                <div className="bg-slate-50 px-6 py-4 flex justify-between items-center border-b border-slate-100">
                                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-500">Line Items</h3>
                                    <button type="button" onClick={handleAddItem} className="text-[10px] bg-blue-100 text-blue-700 font-black uppercase tracking-widest px-3 py-1.5 rounded-lg hover:bg-blue-200 transition-colors">
                                        + Add Item
                                    </button>
                                </div>
                                <div className="p-4 space-y-3">
                                    {form.items.map((item, idx) => (
                                        <div key={idx} className="flex flex-wrap md:flex-nowrap items-center gap-3 p-3 bg-white border border-slate-100 rounded-xl">
                                            <div className="flex-1 min-w-[200px]">
                                                <input type="text" placeholder="Description" required value={item.description} onChange={e => handleItemChange(idx, 'description', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-medium outline-none focus:border-[#1e3a5f]" />
                                            </div>
                                            <div className="w-24">
                                                <input type="number" min="1" placeholder="Qty" required value={item.quantity} onChange={e => handleItemChange(idx, 'quantity', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-medium outline-none focus:border-[#1e3a5f]" />
                                            </div>
                                            <div className="w-32">
                                                <input type="number" min="0" step="0.01" placeholder="Unit Price" required value={item.unitPrice} onChange={e => handleItemChange(idx, 'unitPrice', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-medium outline-none focus:border-[#1e3a5f]" />
                                            </div>
                                            <div className="w-32 text-right font-bold text-slate-700 text-sm">
                                                KSH {item.amount.toLocaleString()}
                                            </div>
                                            <button type="button" onClick={() => handleRemoveItem(idx)} className="text-red-400 hover:text-red-600 p-2">
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            </button>
                                        </div>
                                    ))}
                                    {form.items.length === 0 && (
                                        <div className="text-center p-4 text-slate-400 text-sm font-medium">No items added.</div>
                                    )}
                                </div>
                            </div>

                            <div className="flex justify-end pt-4">
                                <div className="w-full md:w-1/2 space-y-3">
                                    <div className="flex justify-between items-center text-sm font-bold text-slate-500">
                                        <span>Subtotal</span>
                                        <span>KSH {subtotal.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="font-bold text-slate-500">Tax Amount</span>
                                        <input type="number" min="0" step="0.01" value={form.taxAmount} onChange={e => setForm({...form, taxAmount: e.target.value})} className="w-32 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-medium text-right outline-none focus:border-[#1e3a5f]" />
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="font-bold text-slate-500">Discount Amount</span>
                                        <input type="number" min="0" step="0.01" value={form.discountAmount} onChange={e => setForm({...form, discountAmount: e.target.value})} className="w-32 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-medium text-right outline-none focus:border-[#1e3a5f]" />
                                    </div>
                                    <div className="flex justify-between items-center pt-3 border-t border-slate-200">
                                        <span className="text-lg font-black text-[#1e3a5f]">Total Amount</span>
                                        <span className="text-xl font-black text-[#1e3a5f]">KSH {totalAmount.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex space-x-4 justify-end pt-6 border-t border-slate-100">
                                <button type="button" onClick={() => setShowModal(false)} className="bg-slate-100 text-slate-600 px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all">Cancel</button>
                                <button type="submit" disabled={isSubmitting} className="bg-[#1e3a5f] text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-[#152943] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-900/20">
                                    {isSubmitting ? "Saving..." : "Create Invoice"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InvoicesPage;
