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
import NewsletterSubscribersPage from "../components/users/NewsletterSubscribersPage";
import AdminProfilePage from "../components/profile/AdminProfilePage";
import DeliveryAreasPage from "../components/delivery/DeliveryAreasPage";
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
  const [customLogo, setCustomLogo] = useState(null);

  const logout = useCallback(() => {
    sessionStorage.removeItem("adminToken");
    sessionStorage.removeItem("adminUser");
    setSession(null);
  }, []);

  const data = useAdminData(session, logout);
  const isAdmin = session?.user?.role === "admin";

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
  const reviewOrder = (orderId, status, note) =>
    mutate(
      `/orders/admin/${orderId}`,
      { method: "PATCH", body: JSON.stringify({ status, note }) },
      `Order status updated to ${status}.`
    );

  const saveProduct = (payload, productId) =>
    mutate(
      productId ? `/products/${productId}` : "/products",
      {
        method: productId ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      },
      productId ? "Product updated." : "Product created."
    );

  const deleteProduct = (productId) =>
    mutate(
      `/products/${productId}`,
      { method: "DELETE" },
      "Product deleted."
    );

  const saveHeroSlide = (payload, slideId) =>
    mutate(
      slideId ? `/hero/admin/${slideId}` : "/hero/admin",
      {
        method: slideId ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      },
      slideId ? "Hero slide updated." : "Hero slide created."
    );

  const deleteHeroSlide = (slideId) =>
    mutate(
      `/hero/admin/${slideId}`,
      { method: "DELETE" },
      "Hero slide deleted."
    );

  const saveHowItWorks = (payload) =>
    mutate(
      "/how-it-works",
      {
        method: "PUT",
        body: JSON.stringify(payload),
      },
      "How It Works page updated."
    );

  const saveFooter = (payload) =>
    mutate(
      "/footer",
      {
        method: "PUT",
        body: JSON.stringify(payload),
      },
      "Footer content updated."
    );

  const changeRole = (userId, role) =>
    mutate(
      `/admin/users/${userId}/role`,
      {
        method: "PATCH",
        body: JSON.stringify({ role }),
      },
      `User role updated to ${role}.`
    );

  const deleteUser = (userId) =>
    mutate(
      `/admin/users/${userId}`,
      { method: "DELETE" },
      "User account deleted."
    );

  const removeNewsletterSubscriber = (subscriberId) =>
    mutate(
      `/admin/newsletter-subscribers/${subscriberId}`,
      { method: "DELETE" },
      "Newsletter subscriber removed."
    );

  const saveCategory = (payload) =>
    mutate(
      "/categories",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      "Category created."
    );

  const deleteCategoryAction = (categoryId, force = false) =>
    mutate(
      `/categories/${categoryId}${force ? "?force=true" : ""}`,
      { method: "DELETE" },
      "Category deleted."
    );

  const deleteMainCategoryAction = (mainCategory, force = false) =>
    mutate(
      `/categories/main/${encodeURIComponent(mainCategory)}${force ? "?force=true" : ""}`,
      { method: "DELETE" },
      `Main category "${mainCategory}" deleted.`
    );

  const activeLogo = customLogo || data.logoUrl || "/selaigor1.png";

  return (
    <PanelLayout
      session={session}
      page={page}
      setPage={setPage}
      logoUrl={activeLogo}
      loading={data.loading}
      refresh={data.refresh}
      logout={logout}
    >
      {/* Toast Notification Banner */}
      {notice && (
        <div
          role="status"
          className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 shadow-xs"
        >
          <div className="flex items-center gap-2.5">
            <FiCheckCircle className="size-4.5 shrink-0 text-emerald-600" />
            <span className="font-medium">{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100 transition"
            aria-label="Dismiss message"
          >
            <FiX className="size-4" />
          </button>
        </div>
      )}

      {/* Global Error Banner */}
      {data.error && (
        <div
          role="alert"
          className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900 shadow-xs"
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
          onSaveCategory={saveCategory}
          deleteCategory={deleteCategoryAction}
          deleteMainCategory={deleteMainCategoryAction}
          uploadImages={(files) => uploadProductImages(session.token, files)}
        />
      )}

      {page === "delivery-areas" && <DeliveryAreasPage session={session} />}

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

      {page === "users" && isAdmin && (
        <UsersPage
          users={data.users}
          changeRole={changeRole}
          deleteUser={deleteUser}
        />
      )}

      {page === "newsletter" && isAdmin && (
        <NewsletterSubscribersPage
          subscribers={data.newsletterSubscribers}
          removeSubscriber={removeNewsletterSubscriber}
        />
      )}

      {page === "profile" && isAdmin && (
        <AdminProfilePage
          session={session}
          profileData={data.adminProfile}
          onRefresh={data.refresh}
          onLogoUpdated={(newLogo) => {
            setCustomLogo(newLogo);
            setNotice("Website logo updated successfully.");
          }}
        />
      )}
    </PanelLayout>
  );
}