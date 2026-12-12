import React, { useEffect, useMemo, useState } from "react";
import {
  Menu,
  Plus,
  Search,
  Users,
  Wallet,
  Clock,
  CheckCircle2,
  Trash2,
  Phone,
  Building2,
  ArrowUpRight,
  Sparkles,
  Calendar,
  SlidersHorizontal,
} from "lucide-react";
import Sidebar from "./components/Sidebar";
import AnalyticsCanvas from "./components/AnalyticsCanvas";
import { initialClients, initialOrders, monthlyRevenueSeries } from "./data/initialData";

const CLIENTS_KEY = "ulugbek_crm_clients_v2";
const ORDERS_KEY = "ulugbek_crm_orders_v2";

function formatUZS(num) {
  return new Intl.NumberFormat("uz-UZ").format(num) + " so'm";
}

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [clients, setClients] = useState(() => {
    try {
      const saved = localStorage.getItem(CLIENTS_KEY);
      return saved ? JSON.parse(saved) : initialClients;
    } catch {
      return initialClients;
    }
  });

  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem(ORDERS_KEY);
      return saved ? JSON.parse(saved) : initialOrders;
    } catch {
      return initialOrders;
    }
  });

  useEffect(() => {
    localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }, [orders]);

  // Search & Filter states
  const [clientQuery, setClientQuery] = useState("");
  const [clientStatusFilter, setClientStatusFilter] = useState("Barchasi");
  const [orderStatusFilter, setOrderStatusFilter] = useState("Barchasi");

  // Modals
  const [showClientModal, setShowClientModal] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const [newClient, setNewClient] = useState({
    name: "",
    phone: "",
    company: "",
    status: "Yangi",
    totalSpent: "",
  });

  const [newOrder, setNewOrder] = useState({
    clientName: "",
    service: "",
    amount: "",
    status: "Kutilmoqda",
    deadline: "2026-12-28",
    priority: "O'rta",
  });

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  // KPI Metrics
  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((acc, o) => acc + Number(o.amount || 0), 0);
    const activeOrders = orders.filter((o) => o.status !== "Yakunlandi").length;
    const completedOrders = orders.filter((o) => o.status === "Yakunlandi").length;
    return {
      totalClients: clients.length,
      totalRevenue,
      activeOrders,
      completedOrders,
    };
  }, [clients, orders]);

  // Filtered Clients
  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      const matchesQuery =
        c.name.toLowerCase().includes(clientQuery.toLowerCase()) ||
        c.phone.toLowerCase().includes(clientQuery.toLowerCase()) ||
        c.company.toLowerCase().includes(clientQuery.toLowerCase());
      const matchesStatus =
        clientStatusFilter === "Barchasi" || c.status === clientStatusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [clients, clientQuery, clientStatusFilter]);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter(
      (o) => orderStatusFilter === "Barchasi" || o.status === orderStatusFilter
    );
  }, [orders, orderStatusFilter]);

  // Handlers
  const handleAddClient = (e) => {
    e.preventDefault();
    if (!newClient.name.trim()) return;
    const item = {
      id: Date.now(),
      name: newClient.name.trim(),
      phone: newClient.phone.trim() || "+998 90 000 00 00",
      company: newClient.company.trim() || "Shaxsiy mijoz",
      status: newClient.status,
      totalSpent: Number(newClient.totalSpent) || 0,
      ordersCount: 1,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setClients([item, ...clients]);
    setNewClient({ name: "", phone: "", company: "", status: "Yangi", totalSpent: "" });
    setShowClientModal(false);
    triggerToast("Yangi mijoz bazaga muvaffaqiyatli qo'shildi!");
  };

  const handleDeleteClient = (id) => {
    setClients(clients.filter((c) => c.id !== id));
    triggerToast("Mijoz ro'yxatdan o'chirildi.");
  };

  const handleAddOrder = (e) => {
    e.preventDefault();
    if (!newOrder.clientName.trim() || !newOrder.service.trim()) return;
    const randomCode = Math.floor(1046 + Math.random() * 900);
    const item = {
      id: `ORD-${randomCode}`,
      clientName: newOrder.clientName.trim(),
      service: newOrder.service.trim(),
      amount: Number(newOrder.amount) || 1500000,
      status: newOrder.status,
      deadline: newOrder.deadline,
      priority: newOrder.priority,
    };
    setOrders([item, ...orders]);
    setNewOrder({
      clientName: "",
      service: "",
      amount: "",
      status: "Kutilmoqda",
      deadline: "2026-12-28",
      priority: "O'rta",
    });
    setShowOrderModal(false);
    triggerToast("Yangi buyurtma navbatga qo'shildi!");
  };

  const cycleOrderStatus = (orderId) => {
    const flow = ["Kutilmoqda", "Jarayonda", "Yakunlandi"];
    setOrders(
      orders.map((ord) => {
        if (ord.id !== orderId) return ord;
        const nextStatus = flow[(flow.indexOf(ord.status) + 1) % flow.length];
        return { ...ord, status: nextStatus };
      })
    );
    triggerToast("Buyurtma holati yangilandi!");
  };

  const handleDeleteOrder = (orderId) => {
    setOrders(orders.filter((o) => o.id !== orderId));
    triggerToast("Buyurtma o'chirildi.");
  };

  const handleExportJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      clients,
      orders,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ulugbek-crm-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    triggerToast("CRM ma'lumotlari JSON faylga yuklab olindi!");
  };

  const handleResetDemo = () => {
    setClients(initialClients);
    setOrders(initialOrders);
    localStorage.removeItem(CLIENTS_KEY);
    localStorage.removeItem(ORDERS_KEY);
    triggerToast("Barcha ma'lumotlar boshlang'ich demo holatga qaytarildi.");
  };

  const statusBadgeStyle = (status) => {
    switch (status) {
      case "VIP":
        return "bg-[#FF5500]/15 text-[#FF5500] border-[#FF5500]/40";
      case "Faol":
        return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
      case "Yangi":
        return "bg-sky-500/15 text-sky-400 border-sky-500/30";
      case "Yakunlandi":
        return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
      case "Jarayonda":
        return "bg-[#FF5500]/15 text-[#FF5500] border-[#FF5500]/40";
      default:
        return "bg-amber-500/15 text-amber-300 border-amber-500/30";
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onExportJSON={handleExportJSON}
        onResetDemo={handleResetDemo}
        clientsCount={clients.length}
        activeOrdersCount={stats.activeOrders}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-20 px-4 sm:px-8 border-b border-[#222222] bg-[#0D0D0D]/90 backdrop-blur-xl sticky top-0 z-30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2.5 rounded-xl bg-[#161616] border border-[#2A2A2A] text-white hover:border-[#FF5500]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-white">
                {activeTab === "dashboard" && "Boshqaruv Paneli"}
                {activeTab === "clients" && "Mijozlar Bazasi"}
                {activeTab === "orders" && "Buyurtmalar Navbati"}
                {activeTab === "analytics" && "Moliyaviy Hisobotlar"}
              </h1>
              <p className="text-xs text-gray-500 hidden sm:block">
                Real vaqtdagi biznes ko&apos;rsatkichlari va mijozlar oqimi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setShowClientModal(true)}
              className="btn btn-sm h-10 px-4 rounded-xl bg-[#181818] hover:bg-[#242424] text-white border border-[#2E2E2E] hover:border-[#FF5500] font-semibold"
            >
              <Plus className="w-4 h-4 text-[#FF5500]" />
              <span className="hidden sm:inline">Mijoz qo&apos;shish</span>
            </button>

            <button
              onClick={() => setShowOrderModal(true)}
              className="btn btn-sm h-10 px-4 rounded-xl bg-[#FF5500] hover:bg-[#FF6E26] text-white border-none font-bold shadow-lg shadow-[#FF5500]/25"
            >
              <Plus className="w-4 h-4" />
              <span>Yangi buyurtma</span>
            </button>
          </div>
        </header>

        {/* Page Container */}
        <main className="p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-8 animate-panel">
          {/* KPI Row (Always visible on Dashboard & Analytics) */}
          {(activeTab === "dashboard" || activeTab === "analytics") && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              <div className="rounded-3xl bg-[#121212] border border-[#252525] hover:border-[#FF5500]/60 p-6 transition-all">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
                    Jami Mijozlar
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-[#FF5500]/15 text-[#FF5500] flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-3xl font-black text-white">{stats.totalClients} ta</div>
                <div className="mt-2 flex items-center gap-1 text-xs text-emerald-400 font-medium">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>+14% o&apos;tgan oyga nisbatan</span>
                </div>
              </div>

              <div className="rounded-3xl bg-[#121212] border border-[#252525] hover:border-[#FF5500]/60 p-6 transition-all">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
                    Umumiy Savdo
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                    <Wallet className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-white">
                  {(stats.totalRevenue / 1000000).toFixed(1)}M{" "}
                  <span className="text-sm font-normal text-gray-400">so&apos;m</span>
                </div>
                <div className="mt-2 flex items-center gap-1 text-xs text-emerald-400 font-medium">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>{formatUZS(stats.totalRevenue)}</span>
                </div>
              </div>

              <div className="rounded-3xl bg-[#121212] border border-[#252525] hover:border-[#FF5500]/60 p-6 transition-all">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
                    Faol Buyurtmalar
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
                    <Clock className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-3xl font-black text-white">{stats.activeOrders} ta</div>
                <div className="mt-2 text-xs text-gray-400">
                  Jarayonda va kutilayotgan loyihalar
                </div>
              </div>

              <div className="rounded-3xl bg-[#121212] border border-[#252525] hover:border-[#FF5500]/60 p-6 transition-all">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
                    Yakunlangan
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-3xl font-black text-white">{stats.completedOrders} ta</div>
                <div className="mt-2 text-xs text-gray-400">
                  Muvaffaqiyatli topshirilgan ishlar
                </div>
              </div>
            </div>
          )}

          {/* Chart + Recent Orders on Dashboard */}
          {(activeTab === "dashboard" || activeTab === "analytics") && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 rounded-3xl bg-[#121212] border border-[#252525] p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
                  <div>
                    <span className="font-mono text-xs text-[#FF5500] uppercase tracking-wider">
                      HTML5 Canvas Analitika
                    </span>
                    <h2 className="text-xl font-bold text-white mt-0.5">
                      Oylik Daromad Dinamikasi (mln so&apos;m)
                    </h2>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#1C1C1C] border border-[#2C2C2C] font-mono text-xs text-gray-300">
                    2026 II-Yarim yillik
                  </span>
                </div>
                <AnalyticsCanvas data={monthlyRevenueSeries} />
              </div>

              <div className="lg:col-span-5 rounded-3xl bg-[#121212] border border-[#252525] p-6 sm:p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-[#FF5500]" />
                      <span>So&apos;nggi Buyurtmalar</span>
                    </h2>
                    <button
                      onClick={() => setActiveTab("orders")}
                      className="text-xs font-semibold text-[#FF5500] hover:underline"
                    >
                      Barchasi →
                    </button>
                  </div>

                  <div className="space-y-3">
                    {orders.slice(0, 4).map((ord) => (
                      <div
                        key={ord.id}
                        className="p-3.5 rounded-2xl bg-[#181818] border border-[#262626] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-white truncate">
                            {ord.service}
                          </div>
                          <div className="text-xs text-gray-400 mt-0.5">
                            {ord.clientName} •{" "}
                            <span className="font-mono text-gray-300">
                              {formatUZS(ord.amount)}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => cycleOrderStatus(ord.id)}
                          title="Holatni almashtirish uchun bosing"
                          className={`shrink-0 px-3 py-1 rounded-full border text-xs font-semibold transition-transform active:scale-95 ${statusBadgeStyle(
                            ord.status
                          )}`}
                        >
                          {ord.status}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#222222] text-xs text-gray-500 flex items-center justify-between">
                  <span>Holat tugmasini bosib statusni o&apos;zgartiring</span>
                  <span className="font-mono text-[#FF5500]">Auto-Save</span>
                </div>
              </div>
            </div>
          )}

          {/* Clients Table / Directory */}
          {(activeTab === "dashboard" || activeTab === "clients") && (
            <section className="rounded-3xl bg-[#121212] border border-[#252525] p-6 sm:p-7">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white">Mijozlar Bazasi</h2>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Barcha mijozlar, kompaniyalar va xarid tarixi
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Search input */}
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={clientQuery}
                      onChange={(e) => setClientQuery(e.target.value)}
                      placeholder="Ism, telefon yoki kompaniya..."
                      className="input input-sm h-10 w-full pl-10 bg-[#191919] border-[#2C2C2C] focus:border-[#FF5500] focus:outline-none text-white rounded-xl text-sm"
                    />
                  </div>

                  {/* Status Pills */}
                  <div className="flex items-center gap-1.5 bg-[#181818] p-1 rounded-xl border border-[#282828]">
                    {["Barchasi", "VIP", "Faol", "Yangi"].map((st) => (
                      <button
                        key={st}
                        onClick={() => setClientStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                          clientStatusFilter === st
                            ? "bg-[#FF5500] text-white"
                            : "text-gray-400 hover:text-white"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="table w-full">
                  <thead>
                    <tr className="border-b border-[#242424] text-gray-400 font-mono text-xs uppercase">
                      <th>Mijoz</th>
                      <th>Kompaniya</th>
                      <th>Telefon</th>
                      <th>Holat</th>
                      <th>Jami Xarid</th>
                      <th className="text-right">Amal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E1E1E]">
                    {filteredClients.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-10 text-gray-500">
                          So&apos;rov bo&apos;yicha mijoz topilmadi.
                        </td>
                      </tr>
                    ) : (
                      filteredClients.map((client) => (
                        <tr
                          key={client.id}
                          className="hover:bg-[#171717] transition-colors border-none"
                        >
                          <td>
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-[#1F1F1F] border border-[#2E2E2E] text-[#FF5500] font-bold flex items-center justify-center">
                                {client.name.charAt(0)}
                              </div>
                              <div>
                                <div className="font-bold text-white">{client.name}</div>
                                <div className="text-xs text-gray-500 font-mono">
                                  Qo&apos;shilgan: {client.createdAt}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="inline-flex items-center gap-1.5 text-sm text-gray-300">
                              <Building2 className="w-4 h-4 text-gray-500" />
                              {client.company}
                            </span>
                          </td>
                          <td>
                            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-gray-300">
                              <Phone className="w-3.5 h-3.5 text-[#FF5500]" />
                              {client.phone}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`px-3 py-1 rounded-full border text-xs font-semibold ${statusBadgeStyle(
                                client.status
                              )}`}
                            >
                              {client.status}
                            </span>
                          </td>
                          <td className="font-mono text-sm font-semibold text-white">
                            {formatUZS(client.totalSpent)}
                          </td>
                          <td className="text-right">
                            <button
                              onClick={() => handleDeleteClient(client.id)}
                              className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                              title="O'chirish"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Orders Queue Section */}
          {activeTab === "orders" && (
            <section className="rounded-3xl bg-[#121212] border border-[#252525] p-6 sm:p-7">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white">Buyurtmalar Navbati</h2>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Status tugmasini bosib buyurtmani keyingi bosqichga o&apos;tkazing
                  </p>
                </div>

                <div className="flex items-center gap-1.5 bg-[#181818] p-1 rounded-xl border border-[#282828]">
                  <SlidersHorizontal className="w-4 h-4 text-gray-500 ml-2 mr-1" />
                  {["Barchasi", "Kutilmoqda", "Jarayonda", "Yakunlandi"].map((st) => (
                    <button
                      key={st}
                      onClick={() => setOrderStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        orderStatusFilter === st
                          ? "bg-[#FF5500] text-white"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl bg-[#171717] border border-[#272727] hover:border-[#FF5500] p-5 flex flex-col justify-between transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="font-mono text-xs font-bold text-[#FF5500]">
                          {order.id}
                        </span>
                        <button
                          onClick={() => cycleOrderStatus(order.id)}
                          className={`px-3 py-1 rounded-full border text-xs font-semibold cursor-pointer ${statusBadgeStyle(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </button>
                      </div>

                      <h3 className="text-base font-bold text-white">{order.service}</h3>
                      <p className="text-sm text-gray-400 mt-1">Mijoz: {order.clientName}</p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#252525] flex items-center justify-between">
                      <div>
                        <div className="font-mono text-sm font-bold text-white">
                          {formatUZS(order.amount)}
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-gray-500 mt-0.5">
                          <Calendar className="w-3 h-3 text-[#FF5500]" />
                          <span>Muddat: {order.deadline}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteOrder(order.id)}
                        className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        title="Buyurtmani o'chirish"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Add Client Modal */}
      {showClientModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAddClient}
            className="w-full max-w-md rounded-3xl bg-[#141414] border border-[#2C2C2C] p-6 sm:p-7 space-y-4 shadow-2xl animate-panel"
          >
            <h3 className="text-xl font-black text-white">Yangi Mijoz Qo&apos;shish</h3>

            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1.5">
                Mijoz F.I.Sh *
              </label>
              <input
                type="text"
                required
                value={newClient.name}
                onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                placeholder="Masalan: Azizbek Rahimov"
                className="input input-bordered w-full bg-[#1C1C1C] border-[#2E2E2E] focus:border-[#FF5500] text-white rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono text-gray-400 mb-1.5">Telefon</label>
                <input
                  type="text"
                  value={newClient.phone}
                  onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                  placeholder="+998 90 ..."
                  className="input input-bordered w-full bg-[#1C1C1C] border-[#2E2E2E] focus:border-[#FF5500] text-white rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-gray-400 mb-1.5">Holat</label>
                <select
                  value={newClient.status}
                  onChange={(e) => setNewClient({ ...newClient, status: e.target.value })}
                  className="select select-bordered w-full bg-[#1C1C1C] border-[#2E2E2E] focus:border-[#FF5500] text-white rounded-xl"
                >
                  <option value="Yangi">Yangi</option>
                  <option value="Faol">Faol</option>
                  <option value="VIP">VIP</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1.5">
                Kompaniya nomi
              </label>
              <input
                type="text"
                value={newClient.company}
                onChange={(e) => setNewClient({ ...newClient, company: e.target.value })}
                placeholder="Masalan: Andijon Tech MCHJ"
                className="input input-bordered w-full bg-[#1C1C1C] border-[#2E2E2E] focus:border-[#FF5500] text-white rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1.5">
                Boshlang&apos;ich xarid summasi (so&apos;m)
              </label>
              <input
                type="number"
                value={newClient.totalSpent}
                onChange={(e) => setNewClient({ ...newClient, totalSpent: e.target.value })}
                placeholder="2500000"
                className="input input-bordered w-full bg-[#1C1C1C] border-[#2E2E2E] focus:border-[#FF5500] text-white rounded-xl"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowClientModal(false)}
                className="btn bg-[#222222] hover:bg-[#2C2C2C] text-gray-300 border-none rounded-xl"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                className="btn bg-[#FF5500] hover:bg-[#FF6E26] text-white border-none rounded-xl font-bold"
              >
                Saqlash
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Order Modal */}
      {showOrderModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAddOrder}
            className="w-full max-w-md rounded-3xl bg-[#141414] border border-[#2C2C2C] p-6 sm:p-7 space-y-4 shadow-2xl animate-panel"
          >
            <h3 className="text-xl font-black text-white">Yangi Buyurtma Yaratish</h3>

            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1.5">
                Mijoz ismi *
              </label>
              <input
                type="text"
                required
                list="clients-datalist"
                value={newOrder.clientName}
                onChange={(e) => setNewOrder({ ...newOrder, clientName: e.target.value })}
                placeholder="Mijoz ismini yozing yoki tanlang"
                className="input input-bordered w-full bg-[#1C1C1C] border-[#2E2E2E] focus:border-[#FF5500] text-white rounded-xl"
              />
              <datalist id="clients-datalist">
                {clients.map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-mono text-gray-400 mb-1.5">
                Xizmat / Loyiha nomi *
              </label>
              <input
                type="text"
                required
                value={newOrder.service}
                onChange={(e) => setNewOrder({ ...newOrder, service: e.target.value })}
                placeholder="Masalan: Web-sayt va Telegram bot"
                className="input input-bordered w-full bg-[#1C1C1C] border-[#2E2E2E] focus:border-[#FF5500] text-white rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono text-gray-400 mb-1.5">
                  Summa (so&apos;m)
                </label>
                <input
                  type="number"
                  required
                  value={newOrder.amount}
                  onChange={(e) => setNewOrder({ ...newOrder, amount: e.target.value })}
                  placeholder="3500000"
                  className="input input-bordered w-full bg-[#1C1C1C] border-[#2E2E2E] focus:border-[#FF5500] text-white rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-gray-400 mb-1.5">Muddat</label>
                <input
                  type="date"
                  value={newOrder.deadline}
                  onChange={(e) => setNewOrder({ ...newOrder, deadline: e.target.value })}
                  className="input input-bordered w-full bg-[#1C1C1C] border-[#2E2E2E] focus:border-[#FF5500] text-white rounded-xl"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowOrderModal(false)}
                className="btn bg-[#222222] hover:bg-[#2C2C2C] text-gray-300 border-none rounded-xl"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                className="btn bg-[#FF5500] hover:bg-[#FF6E26] text-white border-none rounded-xl font-bold"
              >
                Buyurtma Qo&apos;shish
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Toast */}
      {toastMsg && (
        <div className="toast toast-end z-50">
          <div className="alert bg-[#181818] border border-[#FF5500] text-white shadow-2xl">
            <CheckCircle2 className="w-5 h-5 text-[#FF5500]" />
            <span className="text-sm font-medium">{toastMsg}</span>
          </div>
        </div>
      )}
    </div>
  );
}
