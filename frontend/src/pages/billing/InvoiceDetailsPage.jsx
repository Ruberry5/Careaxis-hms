import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { apiGet, apiPost } from "../../utils/apiClient";

const InvoiceDetailsPage = () => {
    const { id } = useParams();
    const [invoice, setInvoice] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Payment Modal State
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [paymentForm, setPaymentForm] = useState({
        amount: "",
        method: "CASH",
        transactionRef: ""
    });

    const fetchInvoice = async () => {
        try {
            const res = await apiGet(`/billing/invoices/${id}`);
            setInvoice(res.data);
            
            // Calculate balance to pre-fill payment amount
            const totalPaid = res.data.payments?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;
            const balance = Number(res.data.totalAmount) - totalPaid;
            setPaymentForm(prev => ({ ...prev, amount: balance > 0 ? balance : "" }));
        } catch (err) {
            setError(err.message || "Failed to load invoice details");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInvoice();
    }, [id]);

    const handleRecordPayment = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await apiPost(`/billing/invoices/${id}/payments`, paymentForm);
            setShowPaymentModal(false);
            await fetchInvoice(); // refresh data
        } catch (err) {
            alert(err.message || "Failed to record payment");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <div className="p-8 flex justify-center"><div className="animate-spin w-8 h-8 border-4 border-[#1e3a5f] border-t-transparent rounded-full"></div></div>;
    if (error) return <div className="p-8 text-center text-red-500 font-bold">{error}</div>;
    if (!invoice) return <div className="p-8 text-center">Invoice not found.</div>;

    const totalPaid = invoice.payments?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;
    const balance = Number(invoice.totalAmount) - totalPaid;

    const statusColors = {
        PAID: "bg-emerald-100 text-emerald-700 border-emerald-200",
        PARTIAL: "bg-amber-100 text-amber-700 border-amber-200",
        UNPAID: "bg-red-100 text-red-700 border-red-200",
    };

    return (
        <div className="p-8 max-w-4xl mx-auto font-sans">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-black text-[#1e3a5f] tracking-tighter uppercase">Invoice #{invoice.id.slice(-8)}</h1>
                    <p className="text-slate-400 mt-1 font-medium">Issued on {new Date(invoice.issuedAt || invoice.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center space-x-4">
                    <span className={`px-4 py-2 rounded-full text-xs font-black tracking-widest uppercase ${statusColors[invoice.paymentStatus]}`}>
                        {invoice.paymentStatus}
                    </span>
                    <button 
                        onClick={() => window.print()}
                        className="bg-slate-100 text-slate-600 px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all print:hidden"
                    >
                        Print
                    </button>
                </div>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/40 border border-slate-100 mb-8 print:shadow-none print:border-none">
                <div className="grid grid-cols-2 gap-8 mb-8 pb-8 border-b border-slate-100">
                    <div>
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Billed To</h4>
                        <div className="text-lg font-bold text-slate-800">{invoice.patient?.firstName} {invoice.patient?.lastName}</div>
                        <div className="text-sm font-medium text-slate-500">MRN: {invoice.patient?.mrn}</div>
                        {invoice.patient?.email && <div className="text-sm font-medium text-slate-500">{invoice.patient.email}</div>}
                        {invoice.patient?.phone && <div className="text-sm font-medium text-slate-500">{invoice.patient.phone}</div>}
                    </div>
                    <div className="text-right">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Attending Doctor</h4>
                        {invoice.appointment?.doctor ? (
                            <>
                                <div className="text-lg font-bold text-slate-800">Dr. {invoice.appointment.doctor.firstName} {invoice.appointment.doctor.lastName}</div>
                                <div className="text-sm font-medium text-slate-500">{invoice.appointment.doctor.specialization}</div>
                            </>
                        ) : (
                            <div className="text-sm font-medium text-slate-400 italic">Not specified</div>
                        )}
                    </div>
                </div>

                <div className="mb-8">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">Line Items</h4>
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100">
                                <th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400">Description</th>
                                <th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Qty</th>
                                <th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Unit Price</th>
                                <th className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {invoice.items?.map((item, idx) => (
                                <tr key={idx}>
                                    <td className="px-4 py-4 text-sm font-bold text-slate-700">{item.description}</td>
                                    <td className="px-4 py-4 text-sm font-medium text-slate-500 text-center">{item.quantity}</td>
                                    <td className="px-4 py-4 text-sm font-medium text-slate-500 text-right">{Number(item.unitPrice).toLocaleString()}</td>
                                    <td className="px-4 py-4 text-sm font-bold text-slate-700 text-right">{Number(item.amount).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="flex justify-end mb-8 border-b border-slate-100 pb-8">
                    <div className="w-64 space-y-3">
                        <div className="flex justify-between text-sm font-bold text-slate-500">
                            <span>Subtotal</span>
                            <span>KSH {Number(invoice.subtotal).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-sm font-bold text-slate-500">
                            <span>Tax</span>
                            <span>KSH {Number(invoice.taxAmount).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-sm font-bold text-emerald-600">
                            <span>Discount</span>
                            <span>- KSH {Number(invoice.discountAmount).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-lg font-black text-[#1e3a5f] pt-3 border-t border-slate-200">
                            <span>Total</span>
                            <span>KSH {Number(invoice.totalAmount).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-sm font-bold text-emerald-600 pt-1">
                            <span>Amount Paid</span>
                            <span>KSH {totalPaid.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-lg font-black text-red-600 pt-3 border-t border-slate-200">
                            <span>Balance Due</span>
                            <span>KSH {balance.toLocaleString()}</span>
                        </div>
                    </div>
                </div>

                {/* Payments Section */}
                <div>
                    <div className="flex justify-between items-center mb-4 print:hidden">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Payment History</h4>
                        {invoice.paymentStatus !== "PAID" && (
                            <button 
                                onClick={() => setShowPaymentModal(true)}
                                className="bg-emerald-50 text-emerald-600 border border-emerald-200 px-4 py-2 rounded-lg font-black text-[10px] uppercase tracking-widest hover:bg-emerald-100 transition-colors"
                            >
                                + Record Payment
                            </button>
                        )}
                    </div>
                    {invoice.payments?.length === 0 ? (
                        <p className="text-sm font-medium text-slate-400 italic">No payments recorded yet.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-sm">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-100">
                                        <th className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-400">Date</th>
                                        <th className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-400">Method</th>
                                        <th className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-400">Reference</th>
                                        <th className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {invoice.payments?.map(payment => (
                                        <tr key={payment.id}>
                                            <td className="px-4 py-3 font-medium text-slate-600">{new Date(payment.paidAt).toLocaleString()}</td>
                                            <td className="px-4 py-3 font-bold text-slate-700">{payment.method}</td>
                                            <td className="px-4 py-3 font-medium text-slate-500">{payment.transactionRef || "-"}</td>
                                            <td className="px-4 py-3 font-bold text-emerald-600 text-right">KSH {Number(payment.amount).toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Payment Modal */}
            {showPaymentModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 print:hidden">
                    <div className="bg-white rounded-[2rem] p-8 w-full max-w-md shadow-2xl relative">
                        <h2 className="text-2xl font-black text-[#1e3a5f] mb-6">Record Payment</h2>
                        <form onSubmit={handleRecordPayment} className="space-y-4">
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Amount (KSH)</label>
                                <input type="number" step="0.01" max={balance} required value={paymentForm.amount} onChange={e => setPaymentForm({...paymentForm, amount: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#1e3a5f] font-bold text-slate-700 mt-1 transition-all" />
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Payment Method</label>
                                <select required value={paymentForm.method} onChange={e => setPaymentForm({...paymentForm, method: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#1e3a5f] font-bold text-slate-700 mt-1 transition-all">
                                    <option value="CASH">Cash</option>
                                    <option value="CARD">Card</option>
                                    <option value="INSURANCE">Insurance</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-4">Transaction Reference (Optional)</label>
                                <input type="text" value={paymentForm.transactionRef} onChange={e => setPaymentForm({...paymentForm, transactionRef: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-[#1e3a5f] font-bold text-slate-700 mt-1 transition-all" />
                            </div>
                            <div className="flex space-x-4 justify-end pt-4">
                                <button type="button" onClick={() => setShowPaymentModal(false)} className="flex-1 bg-slate-100 text-slate-600 px-6 py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all">Cancel</button>
                                <button type="submit" disabled={isSubmitting} className="flex-1 bg-emerald-500 text-white px-6 py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-emerald-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/20">
                                    {isSubmitting ? "Saving..." : "Submit Payment"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InvoiceDetailsPage;
