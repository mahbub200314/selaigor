import { useCallback, useState } from "react";
import { request, uploadProductImages } from "../api/adminApi";
import LoginForm from "../components/auth/LoginForm";
import DashboardPage from "../components/dashboard/DashboardPage";
import PanelLayout from "../components/layout/PanelLayout";
import OrdersPage from "../components/orders/OrdersPage";
import ProductsPage from "../components/products/ProductsPage";
import UsersPage from "../components/users/UsersPage";
import { useAdminData } from "../hooks/useAdminData";

function savedSession() { try { const token = sessionStorage.getItem("adminToken"); const user = JSON.parse(sessionStorage.getItem("adminUser") || "null"); return token && user && ["admin", "manager"].includes(user.role) ? { token, user } : null; } catch { return null; } }

export default function AdminApp() {
  const [session, setSession] = useState(savedSession); const [page, setPage] = useState("dashboard"); const [notice, setNotice] = useState("");
  const logout = useCallback(() => { sessionStorage.removeItem("adminToken"); sessionStorage.removeItem("adminUser"); setSession(null); }, []);
  const data = useAdminData(session, logout);
  const mutate = async (path, options, message) => { const result = await request(session.token, path, options); setNotice(result.message || message); await data.refresh(); };
  if (!session) return <LoginForm onLogin={setSession} />;
  const saveProduct = (body, id) => mutate(id ? `/products/${id}` : "/products", { method: id ? "PATCH" : "POST", body: JSON.stringify(body) }, "Product saved.");
  const deleteProduct = async (id) => { if (confirm("Delete this product?")) await mutate(`/products/${id}`, { method: "DELETE" }, "Product deleted."); };
  const reviewOrder = (id, status, note) => mutate(`/orders/admin/${id}`, { method: "PATCH", body: JSON.stringify({ status, ...(status === "rejected" ? { note } : {}) }) }, "Order updated.");
  const changeRole = (id, role) => mutate(`/admin/users/${id}/role`, { method: "PATCH", body: JSON.stringify({ role }) }, "User role updated.");
  const deleteUser = async (id, name) => { if (confirm(`Delete ${name}?`)) await mutate(`/admin/users/${id}`, { method: "DELETE" }, "User deleted."); };
  return <PanelLayout session={session} page={page} setPage={setPage} loading={data.loading} refresh={data.refresh} logout={logout}>{notice && <div className="mb-5 flex justify-between rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700"><span>{notice}</span><button onClick={() => setNotice("")}>×</button></div>}{data.error && <div className="mb-5 flex justify-between rounded-xl bg-rose-50 p-4 text-sm text-rose-700"><span>{data.error}</span><button onClick={() => data.setError("")}>×</button></div>}{page === "dashboard" && <DashboardPage orders={data.orders} products={data.products} openOrders={() => setPage("orders")} />}{page === "orders" && <OrdersPage orders={data.orders} reviewOrder={reviewOrder} />}{page === "products" && <ProductsPage products={data.products} categories={data.categories} profiles={data.profiles} saveProduct={saveProduct} deleteProduct={deleteProduct} uploadImages={(files) => uploadProductImages(session.token, files)} />}{page === "users" && session.user.role === "admin" && <UsersPage users={data.users} changeRole={changeRole} deleteUser={deleteUser} />}</PanelLayout>;
}
