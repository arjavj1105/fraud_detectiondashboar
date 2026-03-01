"use client";

import { useEffect, useState } from "react";
import { getStats, getOrders, getFraudSummary, updateOrderStatus, getTrends, getCategories } from "../../lib/api";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Search, AlertTriangle, TrendingUp, Shield, DollarSign, ChevronRight, X } from "lucide-react";

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [allOrders, setAllOrders] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [trends, setTrends] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [fraudSummary, setFraudSummary] = useState<string>("");
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Dashboard");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    const [s, o, t, c] = await Promise.all([
      getStats(),
      getOrders({ flagged_only: true, limit: 50 }),
      getTrends(),
      getCategories(),
    ]);
    setStats(s);
    setAllOrders(o);
    setOrders(o); // Initialize display orders
    setTrends(t);
    setCategories(c);
    setLoading(false);
  }

  async function handleSearch(val: string) {
    setSearch(val);
    applyFilters(val, filter);
  }

  async function handleFilter(f: string) {
    setFilter(f);
    applyFilters(search, f);
  }

  function applyFilters(searchQuery: string, currentFilter: string) {
    let filtered = [...allOrders];

    // Apply Filter Logic
    if (currentFilter === "high") {
      filtered = filtered.filter(o => o.risk_score >= 85);
    } else if (currentFilter === "medium") {
      filtered = filtered.filter(o => o.risk_score >= 70 && o.risk_score < 85);
    } else if (currentFilter !== "all" && currentFilter !== "") {
      filtered = filtered.filter(o => o.category === currentFilter);
    }

    // Apply Search Logic
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(o =>
        o.order_id.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_id.toLowerCase().includes(q)
      );
    }

    setOrders(filtered);
  }

  async function openModal(order: any) {
    setSelectedOrder(order);
    setModalOpen(true);
    setFraudSummary("Generating real-time risk profile...");
    const data = await getFraudSummary(order.order_id);
    setFraudSummary(data.summary);
  }

  async function handleStatusUpdate(status: string) {
    if (!selectedOrder) return;

    // Optimistically update the local state to avoid needing API refetch
    const updatedAllOrders = allOrders.map(o =>
      o.order_id === selectedOrder.order_id ? { ...o, status: status } : o
    );
    setAllOrders(updatedAllOrders);

    // Also update the current filtered view
    const updatedOrders = orders.map(o =>
      o.order_id === selectedOrder.order_id ? { ...o, status: status } : o
    );
    setOrders(updatedOrders);

    setModalOpen(false);
  }

  function riskColor(score: number) {
    if (score >= 85) return "#FF2A2A"; // Vibrant Red
    if (score >= 70) return "#FF9900"; // Vibrant Orange
    return "#00E676"; // Vibrant Green
  }

  function statusColor(status: string) {
    const map: any = {
      "Flagged": "border-red-500 text-red-600 bg-white",
      "Escalated": "border-red-500 text-red-600 bg-white",
      "Pending Review": "border-orange-400 text-orange-500 bg-white",
      "Cleared": "border-green-500 text-green-600 bg-white",
    };
    return map[status] || "border-blue-500 text-blue-600 bg-white";
  }

  if (loading) return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <div className="text-black text-4xl font-bold tracking-tighter mb-4">
          Fraud<span className="text-blue-600">Lens</span>
        </div>
        <div className="text-gray-400 font-medium text-sm uppercase tracking-widest">Initializing Intelligence</div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans selection:bg-blue-100 selection:text-blue-900">

      {/* TOPBAR */}
      <div className="bg-white border-b border-gray-200 px-8 py-5 flex items-center justify-between z-10 relative">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 text-white rounded-md flex items-center justify-center font-bold text-lg leading-none shrink-0 shadow-sm">
            F
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-gray-900">
              FraudLens
            </h1>
            <p className="text-[11px] text-gray-400 font-semibold uppercase tracking-wider mt-0.5 flex items-center gap-1.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-500"></span>
              Live Intelligence
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-md px-3 py-2 w-80 focus-within:ring-2 focus-within:ring-blue-100 focus-within:border-blue-400 transition-all shadow-sm">
          <Search size={16} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search order ID or customer..."
            value={search}
            onChange={e => handleSearch(e.target.value)}
            className="bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400 w-full font-medium"
          />
        </div>
      </div>

      <div className="flex">

        {/* SIDEBAR */}
        <aside className="w-64 min-h-[calc(100vh-77px)] bg-white border-r border-gray-200 py-6 px-4 flex flex-col gap-8 z-0">
          <div className="px-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Overview</div>
          <nav className="flex flex-col gap-1.5 mt-[-1rem]">
            {[
              { icon: <Shield size={18} />, label: "Dashboard" },
              { icon: <AlertTriangle size={18} />, label: "Fraud Queue" },
              { icon: <TrendingUp size={18} />, label: "Risk Trends" },
              { icon: <DollarSign size={18} />, label: "Categories" },
            ].map((item, i) => (
              <div key={i} onClick={() => setActiveTab(item.label)} className={`flex items-center gap-3 px-3 py-2.5 rounded-md cursor-pointer text-sm font-semibold transition-all ${activeTab === item.label ? "bg-gray-900 text-white shadow-sm" : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"}`}>
                <span className={activeTab === item.label ? "text-gray-300" : "text-gray-400"}>{item.icon}</span> {item.label}
              </div>
            ))}
          </nav>

          {/* Alert count */}
          <div className="mt-auto bg-white border border-gray-200 rounded-lg p-5">
            <div className="text-[10px] font-bold tracking-widest text-gray-400 uppercase mb-2 flex items-center gap-2">
              Requires Review
            </div>
            <div className="text-3xl font-bold text-gray-900 tabular-nums tracking-tight">
              {stats?.flagged_orders}
            </div>
            <div className="text-xs text-red-500 font-bold mt-1.5 flex items-center gap-1.5">
              <AlertTriangle size={12} /> High Priority
            </div>
          </div>
        </aside>

        {/* MAIN */}
        <main className="flex-1 p-8 flex flex-col gap-8 bg-[#FAFAFA]">

          {/* STAT CARDS */}
          <div className="grid grid-cols-4 gap-5">
            {[
              { label: "Flagged Orders", value: stats?.flagged_orders, sub: `${stats?.fraud_rate}% fraud rate`, icon: <AlertTriangle size={20} />, iconColor: "text-red-500" },
              { label: "Amount at Risk", value: `₹${(stats?.amount_at_risk / 100000).toFixed(1)}L`, sub: "Across flagged items", icon: <DollarSign size={20} />, iconColor: "text-orange-500" },
              { label: "Amount Saved", value: `₹${(stats?.amount_saved / 100000).toFixed(1)}L`, sub: "Refunds blocked", icon: <Shield size={20} />, iconColor: "text-green-500" },
              { label: "Total Returns", value: stats?.total_returns, sub: `Avg risk score: ${stats?.avg_risk_score}`, icon: <TrendingUp size={20} />, iconColor: "text-blue-500" },
            ].map((card, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm flex flex-col justify-between hover:border-gray-300 transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{card.label}</span>
                  <div className={`${card.iconColor}`}>{card.icon}</div>
                </div>
                <div>
                  <div className="text-3xl font-bold tracking-tight text-gray-900 tabular-nums">{card.value}</div>
                  <div className="text-xs font-semibold text-gray-400 mt-2">{card.sub}</div>
                </div>
              </div>
            ))}
          </div>

          {/* CHARTS */}
          {(activeTab === "Dashboard" || activeTab === "Risk Trends" || activeTab === "Categories") && (
            <div className={`gap-5 ${activeTab === "Dashboard" ? "grid grid-cols-3" : "flex flex-col"}`}>
              {(activeTab === "Dashboard" || activeTab === "Risk Trends") && (
                <div className={`${activeTab === "Dashboard" ? "col-span-2" : "w-full"} bg-white border border-gray-200 rounded-xl p-6 shadow-sm`}>
                  <div className="flex justify-between items-end mb-8">
                    <div>
                      <div className="text-lg font-bold text-gray-900 tracking-tight">Return Velocity</div>
                      <div className="text-sm font-semibold text-gray-400 mt-1">Weekly comparison: Flagged vs Total</div>
                    </div>
                    <div className="flex gap-4 text-xs font-bold">
                      <div className="flex items-center gap-1.5 text-gray-600"><div className="w-2.5 h-2.5 rounded-sm bg-[#0052FF]"></div> Total</div>
                      <div className="flex items-center gap-1.5 text-gray-600"><div className="w-2.5 h-2.5 rounded-sm bg-[#FF0055]"></div> Flagged</div>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={260}>
                    <LineChart data={trends}>
                      <XAxis dataKey="week" tick={{ fill: "#9CA3AF", fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} dy={10} />
                      <YAxis tick={{ fill: "#9CA3AF", fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} dx={-10} />
                      <Tooltip
                        contentStyle={{ background: "#ffffff", border: "1px solid #E5E7EB", borderRadius: 8, fontSize: 13, fontWeight: 600, color: "#111827", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
                        itemStyle={{ fontWeight: 700 }}
                      />
                      <Line type="monotone" dataKey="total_returns" stroke="#0052FF" strokeWidth={3} dot={false} activeDot={{ r: 6, fill: "#0052FF", strokeWidth: 0 }} name="Total" />
                      <Line type="monotone" dataKey="flagged" stroke="#FF0055" strokeWidth={3} dot={false} activeDot={{ r: 6, fill: "#FF0055", strokeWidth: 0 }} name="Flagged" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              {(activeTab === "Dashboard" || activeTab === "Categories") && (
                <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                  <div className="text-lg font-bold text-gray-900 tracking-tight mb-1">Risk by Category</div>
                  <div className="text-sm font-semibold text-gray-400 mb-8">Fraud rate percentage</div>
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={categories} layout="vertical" margin={{ left: 10, right: 30 }}>
                      <XAxis type="number" tick={{ fill: "#9CA3AF", fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
                      <YAxis dataKey="category" type="category" tick={{ fill: "#4B5563", fontSize: 12, fontWeight: 700 }} axisLine={false} tickLine={false} width={80} />
                      <Tooltip
                        cursor={{ fill: "#F3F4F6" }}
                        contentStyle={{ background: "#ffffff", border: "1px solid #E5E7EB", borderRadius: 8, fontSize: 13, fontWeight: 600, color: "#111827", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
                      />
                      <Bar dataKey="fraud_rate" fill="#111827" radius={[0, 4, 4, 0]} name="Fraud Rate %" barSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}

          {/* FRAUD TABLE */}
          {(activeTab === "Dashboard" || activeTab === "Fraud Queue") && (
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden mt-2">
              <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200 bg-white">
                <div className="text-base font-bold text-gray-900 flex items-center gap-2">
                  Operations Queue
                </div>
                <div className="flex gap-2">
                  {["all", "high", "medium", "Electronics", "Clothing"].map(f => (
                    <button key={f} onClick={() => handleFilter(f)}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${filter === f ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-500 hover:bg-gray-100 hover:text-gray-900"}`}>
                      {f.charAt(0).toUpperCase() + f.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50/50">
                    {["Order ID", "Customer Details", "Category", "Reported Reason", "Value", "Risk Score", "Status", ""].map(h => (
                      <th key={h} className="text-left px-6 py-3.5 text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order: any, idx: number) => (
                    <tr key={order.order_id} onClick={() => openModal(order)}
                      className={`border-b border-gray-100 bg-white hover:bg-gray-50 cursor-pointer transition-colors ${idx === orders.length - 1 ? 'border-b-0' : ''}`}>
                      <td className="px-6 py-4 font-mono text-sm font-semibold text-gray-900">{order.order_id}</td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-gray-900">{order.customer_name}</div>
                        <div className="text-xs font-semibold text-gray-500 mt-1">{order.customer_id} · {order.city}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-semibold text-gray-700">{order.category}</span>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-600 max-w-48 truncate">{order.return_reason}</td>
                      <td className="px-6 py-4 text-sm font-bold text-gray-900 tabular-nums">₹{order.order_value?.toLocaleString("en-IN")}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-sm tabular-nums w-6" style={{ color: riskColor(order.risk_score) }}>{order.risk_score}</span>
                          <div className="w-16 h-1.5 bg-gray-200 rounded-none overflow-hidden">
                            <div className="h-full transition-all" style={{ width: `${order.risk_score}%`, background: riskColor(order.risk_score) }}></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 border rounded-md text-[11px] uppercase tracking-wider font-bold ${statusColor(order.status)}`}>{order.status}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <ChevronRight size={18} className="text-gray-300 group-hover:text-gray-600" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </main>
      </div>

      {/* MODAL */}
      {modalOpen && selectedOrder && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-all" onClick={() => setModalOpen(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between p-6 border-b border-gray-200 bg-white sticky top-0 z-10">
              <div>
                <div className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-3">
                  Analysis Report
                  <span className="text-gray-500 bg-gray-100 px-2 py-1 rounded text-sm font-mono tracking-normal">{selectedOrder.order_id}</span>
                </div>
                <div className="text-sm font-semibold text-gray-500 mt-2 flex items-center gap-2">
                  <span className="text-gray-900">{selectedOrder.customer_name}</span> · {selectedOrder.customer_id}
                </div>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-900 transition-colors p-2 hover:bg-gray-100 rounded-md">
                <X size={20} />
              </button>
            </div>

            <div className="p-8 flex flex-col gap-8">
              <div className="grid grid-cols-3 gap-6">
                {[
                  { label: "Order Value", value: `₹${selectedOrder.order_value?.toLocaleString("en-IN")}` },
                  { label: "Risk Score", value: `${selectedOrder.risk_score}`, color: riskColor(selectedOrder.risk_score) },
                  { label: "Category", value: selectedOrder.category },
                  { label: "Return Gap", value: `${selectedOrder.return_day_gap} days` },
                  { label: "History", value: `${selectedOrder.return_count} returns`, color: selectedOrder.return_count >= 6 ? "#FF0055" : "" },
                  { label: "Current Status", value: selectedOrder.status },
                ].map((item, i) => (
                  <div key={i} className={`flex flex-col gap-1.5`}>
                    <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">{item.label}</div>
                    <div className="text-xl font-bold tracking-tight text-gray-900 tabular-nums" style={item.color ? { color: item.color } : {}}>{item.value}</div>
                  </div>
                ))}
              </div>

              <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-gray-50 border-b border-gray-200 px-5 py-3 text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.6)]"></span> Core Intelligence
                </div>
                <div className="p-5 bg-white">
                  <pre className="text-sm font-medium text-gray-700 whitespace-pre-wrap leading-relaxed font-sans">{fraudSummary}</pre>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center p-6 border-t border-gray-200 bg-gray-50 sticky bottom-0">
              <div className="flex gap-3">
                <button onClick={() => handleStatusUpdate("Escalated")} className="px-5 py-2.5 bg-red-600 text-white rounded-md text-sm font-bold hover:bg-red-700 transition-colors shadow-sm">
                  Flag & Escalate
                </button>
                <button onClick={() => handleStatusUpdate("Cleared")} className="px-5 py-2.5 bg-gray-900 text-white rounded-md text-sm font-bold hover:bg-black transition-colors shadow-sm">
                  Approve Return
                </button>
                <button onClick={() => handleStatusUpdate("Pending Review")} className="px-5 py-2.5 bg-white text-gray-700 border border-gray-300 shadow-sm rounded-md text-sm font-bold hover:bg-gray-50 transition-colors">
                  Hold for Review
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}