import { useState, useEffect } from "react";
import { apiGet, apiPost, apiDelete } from "../../utils/apiClient";

const InvitationsPage = () => {
  const [invitations, setInvitations] = useState([]);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [role, setRole] = useState("DOCTOR");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [tempCredentials, setTempCredentials] = useState(null);
  const [resendingId, setResendingId] = useState(null);

  const fetchInvitations = async () => {
    try {
      const resp = await apiGet("/invitations");
      setInvitations(resp.data);
    } catch (err) {
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchInvitations();
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    setLoading(true);
    setTempCredentials(null);
    try {
      const resp = await apiPost("/invitations", { email, role, firstName, lastName });
      setEmail("");
      setFirstName("");
      setLastName("");
      setTempCredentials({
          email: resp.data.email,
          password: resp.data.tempPassword
      });
      fetchInvitations();
    } catch (err) {
      alert(err.message);
    } finally {
        setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to revoke this invitation?")) return;
    try {
      await apiDelete(`/invitations/${id}`);
      fetchInvitations();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleResend = async (id) => {
    setResendingId(id);
    try {
      const resp = await apiPost(`/invitations/${id}/resend`);
      alert(resp.message || "Invitation resent successfully");
      fetchInvitations();
    } catch (err) {
      alert(err.message);
    } finally {
      setResendingId(null);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-end mb-10">
        <div>
            <h1 className="text-3xl font-bold text-slate-800">Staff Invitations</h1>
            <p className="text-slate-500 mt-1">Manage and send secure onboarding links to new employees.</p>
        </div>
      </div>

      {tempCredentials && (
          <div className="mb-8 p-6 bg-emerald-50 border border-emerald-200 rounded-3xl shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="flex items-start space-x-4">
                  <div className="bg-emerald-500 p-2 rounded-xl text-white">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                  </div>
                  <div>
                      <h3 className="text-emerald-800 font-bold">Invitation Sent Successfully!</h3>
                      <p className="text-emerald-600 text-sm mt-1">Please share these temporary credentials with the user:</p>
                      <div className="mt-4 flex flex-wrap gap-4">
                          <div className="bg-white px-4 py-2 rounded-xl border border-emerald-100 shadow-sm">
                              <span className="text-[10px] text-emerald-400 font-bold uppercase block tracking-wider">Email</span>
                              <span className="font-mono text-emerald-900">{tempCredentials.email}</span>
                          </div>
                          <div className="bg-white px-4 py-2 rounded-xl border border-emerald-100 shadow-sm">
                              <span className="text-[10px] text-emerald-400 font-bold uppercase block tracking-wider">Temp Password</span>
                              <span className="font-mono text-emerald-900 font-bold">{tempCredentials.password}</span>
                          </div>
                      </div>
                      <button 
                        onClick={() => setTempCredentials(null)}
                        className="mt-4 text-xs font-bold text-emerald-700 hover:underline"
                      >
                        Dismiss this notification
                      </button>
                  </div>
              </div>
          </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Send Invitation Form */}
        <div className="lg:col-span-1 border border-slate-200 rounded-3xl p-6 bg-white shadow-sm h-fit sticky top-24">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center space-x-2">
            <div className="w-2 h-6 bg-blue-500 rounded-full"></div>
            <span>Send New Invite</span>
          </h3>
          <form onSubmit={handleSend} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-2">First Name</label>
                    <input
                        type="text"
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500 transition-all text-sm"
                        placeholder="John"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                    />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Last Name</label>
                    <input
                        type="text"
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500 transition-all text-sm"
                        placeholder="Doe"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                    />
                </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Email Address</label>
              <input
                type="email"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500 transition-all text-sm"
                placeholder="new.staff@hms.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Assign Role</label>
              <select
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-500 transition-all font-medium appearance-none text-sm"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="DOCTOR">Doctor</option>
                <option value="PHARMACIST">Pharmacist</option>
                <option value="RECEPTIONIST">Receptionist</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-[#1e3a5f] hover:bg-[#152943] text-white font-bold rounded-xl shadow-lg transition-all active:scale-95 disabled:opacity-50 mt-4"
            >
              {loading ? "Sending..." : "Create & Send Credentials"}
            </button>
          </form>
        </div>

        {/* List of Invitations */}
        <div className="lg:col-span-2 border border-slate-200 rounded-3xl overflow-hidden bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">New Staff Email</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Role</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {fetching ? (
                    <tr><td colSpan="4" className="text-center py-20 text-slate-400">Loading invitations...</td></tr>
                ) : invitations.length === 0 ? (
                    <tr><td colSpan="4" className="text-center py-20 text-slate-400">No active invitations found.</td></tr>
                ) : invitations.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-5">
                        <div className="font-semibold text-slate-700">{inv.email}</div>
                        <div className="text-[10px] text-slate-400 mt-1">
                          Sent by {inv.invitedBy?.firstName} {inv.invitedBy?.lastName}
                        </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="px-3 py-1 bg-slate-100 rounded-lg text-[10px] font-bold text-slate-600">
                        {inv.role}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      {inv.used ? (
                        <span className="flex items-center space-x-2 text-emerald-600 text-xs font-bold">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-600"></div>
                          <span>ACCEPTED</span>
                        </span>
                      ) : new Date(inv.expiresAt) < new Date() ? (
                        <span className="flex items-center space-x-2 text-red-500 text-xs font-bold">
                          <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                          <span>EXPIRED</span>
                        </span>
                      ) : (
                        <span className="flex items-center space-x-2 text-blue-500 text-xs font-bold">
                          <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
                          <span>PENDING</span>
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-5 text-right flex items-center justify-end space-x-4">
                      {!inv.used && (
                        <button
                          onClick={() => handleResend(inv.id)}
                          disabled={resendingId === inv.id}
                          className="text-xs font-bold text-blue-500 hover:text-blue-700 disabled:opacity-50 transition-colors"
                        >
                          {resendingId === inv.id ? "Sending..." : "Resend"}
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(inv.id)}
                        className="text-slate-300 hover:text-red-500 transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvitationsPage;

