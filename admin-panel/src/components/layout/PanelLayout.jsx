import {
  FiBox,
  FiFileText,
  FiLink,
  FiGrid,
  FiImage,
  FiLogOut,
  FiRefreshCw,
  FiShoppingBag,
  FiUsers,
} from "react-icons/fi";

const baseNavItems = [
  { id: "dashboard", label: "Dashboard", icon: FiGrid },
  { id: "orders", label: "Orders & Payments", icon: FiShoppingBag },
  { id: "products", label: "Products", icon: FiBox },
];

const adminNavItems = [
  { id: "hero", label: "Hero Section", icon: FiImage },
  { id: "how-it-works", label: "How It Works", icon: FiFileText },
  { id: "footer", label: "Footer", icon: FiLink },
];

/**
 * PanelLayout Component
 * Main shell for the admin portal with responsive sidebar and topbar navigation.
 */
export default function PanelLayout({
  session,
  page,
  setPage,
  loading,
  refresh,
  logout,
  children,
}) {
  const isAdmin = session?.user?.role === "admin";
  const navItems = isAdmin
    ? [...baseNavItems, ...adminNavItems, { id: "users", label: "Users", icon: FiUsers }]
    : baseNavItems;

  const currentNav = navItems.find((item) => item.id === page);
  const activeTitle = currentNav?.label || "Dashboard";

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800 antialiased">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 hidden w-64 flex-col bg-slate-950 p-5 text-slate-300 md:flex z-30">
        {/* Brand */}
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex size-15 items-center justify-center rounded-xl  text-white ">
            <img src="/selaigor1.png"  alt="selaigor logo" className="rounded-[0.5rem]" />
          </div>
          <div>
            <p className="text-xl font-black tracking-tight text-white leading-tight">
              Selaigor
            </p>
            <p className="text-xs font-semibold text-slate-400">Control Panel</p>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 space-y-1.5" aria-label="Main navigation">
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
                    : "text-slate-400 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <Icon className={`size-4.5 ${isActive ? "text-white" : "text-slate-400"}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Card */}
        <div className="mt-auto rounded-2xl border border-slate-800 bg-slate-900/90 p-4">
          <div className="flex items-center justify-between">
            <div className="min-w-0 pr-2">
              <p className="truncate text-sm font-bold text-white">
                {session?.user?.name || "Administrator"}
              </p>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                {session?.user?.role || "Staff"}
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              title="Logout"
              className="flex size-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-500/20 hover:text-rose-400 transition"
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
                className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Icon className="size-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Page Content Viewport */}
        <section className="p-4 sm:p-6 md:p-8 max-w-7xl">
          {children}
        </section>
      </div>
    </main>
  );
}
