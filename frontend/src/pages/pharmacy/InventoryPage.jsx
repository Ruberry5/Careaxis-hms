import { useState, useMemo } from "react";
import { mockInventory } from "../../utils/mockData";

const InventoryPage = () => {
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);

  const filteredInventory = useMemo(() => {
    if (!showLowStockOnly) return mockInventory;
    return mockInventory.filter((item) => item.isLowStock);
  }, [showLowStockOnly]);

  const lowStockCount = mockInventory.filter(item => item.isLowStock).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Pharmacy Inventory</h1>
          <p className="text-slate-500 text-sm">Monitor medication levels and expiry dates</p>
        </div>
        <button
          onClick={() => setShowLowStockOnly(!showLowStockOnly)}
          className={`px-5 py-2.5 rounded-xl font-bold transition-all flex items-center space-x-2 border shadow-sm ${
            showLowStockOnly
              ? "bg-[#1e3a5f] text-white border-[#1e3a5f]"
              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
          }`}
        >
          <div className={`w-3 h-3 rounded-full ${showLowStockOnly ? "bg-white animate-pulse" : "bg-slate-300"}`}></div>
          <span>{showLowStockOnly ? "Showing Low Stock Only" : "Show Low Stock Only"}</span>
        </button>
      </div>

      {/* Alert Banner */}
      {lowStockCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-center space-x-3 text-amber-800 shadow-sm animate-in slide-in-from-top duration-500">
           <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-white shrink-0 font-bold">!</div>
           <div className="flex-1">
              <span className="font-bold">{lowStockCount} medications</span> are running low and need restocking as soon as possible.
           </div>
           {!showLowStockOnly && (
             <button 
                onClick={() => setShowLowStockOnly(true)}
                className="text-xs font-black uppercase tracking-widest text-amber-700 hover:underline"
             >
                Filter Now
             </button>
           )}
        </div>
      )}

      {/* Inventory Table Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">Medication</th>
                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-slate-400 text-center">Stock Level</th>
                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-slate-400 text-center">Reorder Level</th>
                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">Expiry Date</th>
                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">Status</th>
                <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-slate-400 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredInventory.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div>
                      <div className="font-bold text-slate-800 text-sm">{item.medication.name}</div>
                      <div className="text-xs text-slate-400 font-medium">{item.medication.description}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className={`text-sm font-black ${item.isLowStock ? "text-red-600 animate-pulse" : "text-emerald-600"}`}>
                      {item.quantity} units
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="text-xs font-bold text-slate-400">{item.reorderLevel} units</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-xs font-semibold text-slate-600">
                      {new Date(item.expiryDate).toLocaleDateString("en-US", { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {item.isLowStock ? (
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-bold tracking-widest uppercase bg-red-100 text-red-700 border border-red-200">
                        Low Stock
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-bold tracking-widest uppercase bg-emerald-100 text-emerald-700 border border-emerald-200">
                        In Stock
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                     <button className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-[10px] font-black uppercase tracking-wider hover:bg-[#1e3a5f] hover:text-white hover:border-[#1e3a5f] transition-all">
                       Restock
                     </button>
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

export default InventoryPage;
