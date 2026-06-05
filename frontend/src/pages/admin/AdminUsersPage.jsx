import { useState, useEffect } from "react";
import { apiGet, apiPatch, apiDelete } from "../../utils/apiClient";

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  const fetchUsers = async () => {
    try {
      const resp = await apiGet("/users");
      setUsers(resp.data);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleUserStatus = async (user) => {
    try {
      await apiPatch(`/users/${user.id}`, { isActive: !user.isActive });
      fetchUsers();
    } catch (err) {
      alert("Failed to update user status");
    }
  };

  const filteredUsers = users.filter(user => 
    user.email?.toLowerCase().includes(filter.toLowerCase()) ||
    user.firstName?.toLowerCase().includes(filter.toLowerCase()) ||
    user.lastName?.toLowerCase().includes(filter.toLowerCase()) ||
    user.role?.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Staff Management</h1>
          <p className="text-slate-500 mt-1">Directory of all registered medical and administrative staff.</p>
        </div>
        
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search staff members..."
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl outline-none focus:border-blue-500 transition-all shadow-sm"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <svg className="w-5 h-5 absolute left-4 top-3.5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">User Profile</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Role</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Account Status</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Registered</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="5" className="text-center py-20 text-slate-400 font-medium">Loading staff records...</td></tr>
              ) : filteredUsers.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-20 text-slate-400 font-medium">No users found.</td></tr>
              ) : filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-slate-100 to-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm shadow-inner group-hover:scale-110 transition-transform duration-300">
                            {user.firstName?.[0]}{user.lastName?.[0]}
                        </div>
                        <div>
                            <div className="text-sm font-bold text-slate-800">{user.firstName} {user.lastName}</div>
                            <div className="text-[11px] text-slate-400 font-medium lowercase tracking-tight">{user.email}</div>
                        </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black tracking-tight ${
                        user.role === 'SUPER_ADMIN' ? 'bg-red-50 text-red-500 ring-1 ring-red-100' :
                        user.role === 'ADMIN' ? 'bg-orange-50 text-orange-600 ring-1 ring-orange-100' :
                        user.role === 'DOCTOR' ? 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100' :
                        'bg-slate-50 text-slate-600 ring-1 ring-slate-200'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`flex items-center space-x-2 text-[10px] font-black ${user.isActive ? 'text-emerald-500' : 'text-slate-300'}`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${user.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></div>
                      <span>{user.isActive ? 'ACTIVE ACCESS' : 'SUSPENDED'}</span>
                    </span>
                  </td>
                  <td className="px-8 py-5 text-sm text-slate-500 font-medium">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex items-center justify-end space-x-2">
                        <button 
                            onClick={() => toggleUserStatus(user)}
                            className={`p-2 rounded-lg transition-all ${user.isActive ? 'text-slate-300 hover:text-orange-500 hover:bg-orange-50' : 'text-emerald-500 bg-emerald-50 hover:bg-emerald-100'}`}
                            title={user.isActive ? "Deactivate User" : "Activate User"}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636" /></svg>
                        </button>
                        <button 
                            className="p-2 rounded-lg text-slate-300 hover:text-blue-500 hover:bg-blue-50 transition-all"
                            title="Edit User"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminUsersPage;
