import { useCallback, useState } from "react";
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiX,
} from "react-icons/fi";
import { request, uploadProductImages } from "../api/adminApi";
import LoginForm from "../components/auth/LoginForm";
import DashboardPage from "../components/dashboard/DashboardPage";
import FooterPage from "../components/content/FooterPage";
import HowItWorksPage from "../components/content/HowItWorksPage";
import HeroPage from "../components/hero/HeroPage";
import PanelLayout from "../components/layout/PanelLayout";
import OrdersPage from "../components/orders/OrdersPage";
import ProductsPage from "../components/products/ProductsPage";
import UsersPage from "../components/users/UsersPage";
import { useAdminData } from "../hooks/useAdminData";

/**
 * Retrieves the saved admin/manager session from sessionStorage
 */
function getSavedSession() {
  try {
    const token = sessionStorage.getItem("adminToken");
    const user = JSON.parse(sessionStorage.getItem("adminUser") || "null");
    if (token && user && ["admin", "manager"].includes(user.role)) {
      return { token, user };
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * AdminApp Component
 * Root controller for the administration application.
 */
export default function AdminApp() {
  const [session, setSession] = useState(getSavedSession);
  const [page, setPage] = useState("dashboard");
  const [notice, setNotice] = useState("");

  const logout = useCallback(() => {
    sessionStorage.removeItem("adminToken");
    sessionStorage.removeItem("adminUser");
    setSession(null);
  }, []);

  const data = useAdminData(session, logout);
  const isAdmin = session.user?.role === "admin";

  /**
   * Helper to execute state-changing requests and automatically refresh dashboard data
   */
  const mutate = async (path, options, defaultMessage) => {
    try {
      const result = await request(session.token, path, options);
      setNotice(result.message || defaultMessage);
      await data.refresh();
      return result;
    } catch (err) {
      data.setError(err?.message || "Operation failed.");
      throw err;
    }
  };

  if (!session) {
    return <LoginForm onLogin={setSession} />;
  }

  // Action handlers
  const saveProduct = (body, id) =>
    mutate(
      id ? `/products/${id}` : "/products",
      {
        method: id ? "PATCH" : "POST",
        body: JSON.stringify(body),
      },
      "Product saved successfully."
    );

  const deleteProduct = async (id) => {
    if (window.confirm("Are you sure you want to permanently delete this product?")) {
      await mutate(`/products/${id}`, { method: "DELETE" }, "Product deleted.");
    }
  };

  const saveCategory = async (body) => {
    const result = await mutate(
      "/categories",
      {
        method: "POST",
        body: JSON.stringify(body),
      },
      "Category created successfully."
    );
    return result.data;
  };

  const saveHeroSlide = (body, id) =>
    mutate(
      id ? `/hero/${id}` : "/hero",
      {
        method: id ? "PATCH" : "POST",
        body: JSON.stringify(body),
      },
      "Hero slide saved successfully."
    );

  const saveHowItWorks = async (body) => {
    const result = await mutate(
      "/how-it-works/admin",
      { method: "PUT", body: JSON.stringify(body) },
      "How Selaigor Works content updated."
    );
    return result.data;
  };

  const saveFooter = async (body) => {
    const result = await mutate(
      "/footer/admin",
      { method: "PUT", body: JSON.stringify(body) },
      "Footer content updated."
    );
    return result.data;
  };

  const deleteHeroSlide = async (id) => {
    if (window.confirm("Are you sure you want to permanently delete this hero slide?")) {
      await mutate(`/hero/${id}`, { method: "DELETE" }, "Hero slide deleted.");
    }
  };

  const reviewOrder = (id, status, note) =>
    mutate(
      `/orders/admin/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify({
          status,
          ...(status === "rejected" ? { note } : {}),
        }),
      },
      "Order status updated."
    );

  const changeRole = (id, role) =>
    mutate(
      `/admin/users/${id}/role`,
      {
        method: "PATCH",
        body: JSON.stringify({ role }),
      },
      "User role updated successfully."
    );

  const deleteUser = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete user account "${name}"?`)) {
      await mutate(`/admin/users/${id}`, { method: "DELETE" }, "User deleted.");
    }
  };

  return (
    <PanelLayout
      session={session}
      page={page}
      setPage={setPage}
      loading={data.loading}
      refresh={data.refresh}
      logout={logout}
    >
      {/* Success Notification Alert */}
      {notice && (
        <div
          role="status"
          className="mb-5 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 shadow-xs"
        >
          <div className="flex items-center gap-2.5">
            <FiCheckCircle className="size-4.5 shrink-0 text-emerald-600" />
            <span className="font-medium">{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="rounded-lg p-1 text-emerald-600 hover:bg-emerald-100 transition"
            aria-label="Dismiss notice"
          >
            <FiX className="size-4" />
          </button>
        </div>
      )}

      {/* Error Notification Alert */}
      {data.error && (
        <div
          role="alert"
          className="mb-5 flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 shadow-xs"
        >
          <div className="flex items-center gap-2.5">
            <FiAlertTriangle className="size-4.5 shrink-0 text-rose-600" />
            <span className="font-medium">{data.error}</span>
          </div>
          <button
            type="button"
            onClick={() => data.setError("")}
            className="rounded-lg p-1 text-rose-600 hover:bg-rose-100 transition"
            aria-label="Dismiss error"
          >
            <FiX className="size-4" />
          </button>
        </div>
      )}

      {/* Page Routing */}
      {page === "dashboard" && (
        <DashboardPage
          orders={data.orders}
          products={data.products}
          openOrders={() => setPage("orders")}
        />
      )}

      {page === "orders" && (
        <OrdersPage orders={data.orders} reviewOrder={reviewOrder} />
      )}

      {page === "products" && (
        <ProductsPage
          products={data.products}
          categories={data.categories}
          profiles={data.profiles}
          saveProduct={saveProduct}
          deleteProduct={deleteProduct}
          saveCategory={saveCategory}
          uploadImages={(files) => uploadProductImages(session.token, files)}
        />
      )}

      {isAdmin && page === "hero" && (
        <HeroPage
          slides={data.heroSlides}
          saveSlide={saveHeroSlide}
          deleteSlide={deleteHeroSlide}
          uploadImages={(files) => uploadProductImages(session.token, files)}
        />
      )}

      {isAdmin && page === "how-it-works" && (
        <HowItWorksPage
          content={data.howItWorks}
          saveContent={saveHowItWorks}
        />
      )}

      {isAdmin && page === "footer" && (
        <FooterPage content={data.footer} saveContent={saveFooter} />
      )}

      {page === "users" && session.user?.role === "admin" && (
        <UsersPage
          users={data.users}
          changeRole={changeRole}
          deleteUser={deleteUser}
        />
      )}
    </PanelLayout>
  );
}