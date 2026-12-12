import React from "react";
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  BarChart3,
  Download,
  RotateCcw,
  Terminal,
  X,
} from "lucide-react";

const navItems = [
  { id: "dashboard", label: "Boshqaruv paneli", icon: LayoutDashboard },
  { id: "clients", label: "Mijozlar bazasi", icon: Users },
  { id: "orders", label: "Buyurtmalar navbati", icon: ShoppingBag },
  { id: "analytics", label: "Hisobotlar & Grafik", icon: BarChart3 },
];

export default function Sidebar({
  activeTab,
  setActiveTab,
  mobileOpen,
  setMobileOpen,
  onExportJSON,
  onResetDemo,
  clientsCount,
  activeOrdersCount,
}) {
  return (
    <>
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-[#101010] border-r border-[#242424] flex flex-col justify-between transition-transform duration-300 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          {/* Brand */}
          <div className="h-20 px-6 flex items-center justify-between border-b border-[#222222]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FF5500] text-white flex items-center justify-center shadow-lg shadow-[#FF5500]/30">
                <Terminal className="w-5 h-5" />
              </div>
              <div>
                <div className="font-black text-lg tracking-tight text-white">
                  ULUG&apos;BEK <span className="text-[#FF5500]">CRM</span>
                </div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-gray-500">
                  Boshqaruv Tizimi v2.0
                </div>
              </div>
            </div>

            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-lg bg-[#1A1A1A] text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Menu */}
          <nav className="p-4 space-y-1.5 mt-2">
            <div className="px-3 pb-2 font-mono text-[11px] uppercase tracking-wider text-gray-500">
              Asosiy bo&apos;limlar
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-[#FF5500] text-white shadow-lg shadow-[#FF5500]/25"
                      : "text-gray-400 hover:bg-[#191919] hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </span>

                  {item.id === "clients" && (
                    <span
                      className={`px-2 py-0.5 rounded-md font-mono text-xs ${
                        isActive ? "bg-black/25 text-white" : "bg-[#1F1F1F] text-gray-300"
                      }`}
                    >
                      {clientsCount}
                    </span>
                  )}
                  {item.id === "orders" && (
                    <span
                      className={`px-2 py-0.5 rounded-md font-mono text-xs ${
                        isActive ? "bg-black/25 text-white" : "bg-[#1F1F1F] text-[#FF5500]"
                      }`}
                    >
                      {activeOrdersCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Data Controls */}
        <div className="p-4 border-t border-[#222222] space-y-2.5">
          <button
            onClick={onExportJSON}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#181818] hover:bg-[#222222] border border-[#2A2A2A] hover:border-[#FF5500] text-xs font-semibold text-gray-200 transition-all"
          >
            <Download className="w-4 h-4 text-[#FF5500]" />
            <span>Ma&apos;lumotlarni JSON yuklash</span>
          </button>

          <button
            onClick={onResetDemo}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-transparent hover:bg-[#181818] text-xs font-medium text-gray-500 hover:text-gray-300 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Demo holatga qaytarish</span>
          </button>
        </div>
      </aside>
    </>
  );
}
