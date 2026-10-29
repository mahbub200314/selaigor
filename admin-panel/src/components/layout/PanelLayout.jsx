import {
  FiBox,
  FiFileText,
  FiGrid,
  FiImage,
  FiLink,
  FiLogOut,
  FiMail,
  FiRefreshCw,
  FiShield,
  FiShoppingBag,
  FiUsers,
  FiTruck,
} from "react-icons/fi";
import { getApiAssetUrl } from "../../api/adminApi";

const baseNavItems = [
  { id: "dashboard", label: "Dashboard", icon: FiGrid },
  { id: "orders", label: "Orders & Payments", icon: FiShoppingBag },
  { id: "products", label: "Products", icon: FiBox },
  { id: "delivery-areas", label: "Delivery Areas", icon: FiTruck },
];

const adminNavItems = [
  { id: "hero", label: "Hero Section", icon: FiImage },
  { id: "how-it-works", label: "How It Works", icon: FiFileText },
  { id: "footer", label: "Footer", icon: FiLink },
  { id: "users", label: "Users", icon: FiUsers },
  { id: "newsletter", label: "Subscribers", icon: FiMail },
  { id: "profile", label: "Admin Profile", icon: FiShield },
];

/**
 * PanelLayout Component
 * Main shell for the admin portal with responsive sidebar and topbar navigation.
 */
export default function PanelLayout({
  session,
  page,
  setPage,
  logoUrl,
  loading,
  refresh,
  logout,
  children,
}) {
  const isAdmin = session?.user?.role === "admin";
  const navItems = isAdmin
    ? [...baseNavItems, ...adminNavItems]
    : baseNavItems;

  const currentNav = navItems.find((item) => item.id === page);
  const activeTitle = currentNav?.label || "Dashboard";
  const effectiveLogo = getApiAssetUrl(logoUrl);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800 antialiased">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 hidden w-64 flex-col bg-[#f7f3f0] p-5 text-slate-300 md:flex z-30">
        {/* Brand */}
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex size-14 items-center justify-center rounded-xl bg-white/5 p-1 text-white border border-white/10 overflow-hidden">
            <img
              src={effectiveLogo}
              alt="selaigor logo"
              className="max-h-11 max-w-full object-contain rounded-md"
              onError={(e) => {
                e.currentTarget.src = "/selaigor1.png";
              }}
            />
          </div>
          <div>
            <p className="text-xl font-black tracking-tight text-black leading-tight">
              Selaigor
            </p>
            <p className="text-xs font-semibold text-slate-400">Control Panel</p>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto no-scrollbar" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPage(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                    : "text-slate-400 hover:bg-blue-500 hover:text-white"
                }`}
              >
                <Icon className={`size-4.5 ${isActive ? "text-white" : "text-slate-400"}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Card */}
        <div className="mt-auto rounded-2xl border border-slate-800 bg-slate-900/90 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => isAdmin && setPage("profile")}
              className="min-w-0 flex-1 text-left group transition cursor-pointer"
              title={isAdmin ? "Go to Admin Profile & Settings" : undefined}
            >
              <p className="truncate text-sm font-bold text-white group-hover:text-indigo-300">
                {session?.user?.name || "Administrator"}
              </p>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                {session?.user?.role || "Staff"}
              </p>
            </button>
            <button
              type="button"
              onClick={logout}
              title="Logout"
              className="flex size-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-500/20 hover:text-rose-400 transition shrink-0"
              aria-label="Logout"
            >
              <FiLogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="md:pl-64">
        {/* Sticky Header */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/95 px-5 py-3.5 backdrop-blur-md md:px-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
              {session?.user?.role} workspace
            </p>
            <h1 className="text-lg font-black text-slate-900 sm:text-xl">
              {activeTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="btn-secondary flex items-center gap-2 !py-2 !px-3.5"
              onClick={refresh}
              disabled={loading}
              title="Refresh data"
            >
              <FiRefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">
                {loading ? "Refreshing…" : "Refresh"}
              </span>
            </button>

            <button
              type="button"
              className="btn-secondary flex items-center gap-1.5 !py-2 !px-3 text-rose-600 hover:bg-rose-50 md:hidden"
              onClick={logout}
            >
              <FiLogOut className="size-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Mobile Navigation bar */}
        <nav
          className="flex gap-2 overflow-x-auto border-b border-slate-200 bg-white p-3 md:hidden no-scrollbar"
          aria-label="Mobile navigation"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPage(item.id)}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                }`}
              >
                <Icon className="size-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Page Content Viewport */}
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">{children}</div>
      </div>
    </main>
  );
}
