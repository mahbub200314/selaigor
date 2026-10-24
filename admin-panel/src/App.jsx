
// Kept as a compatibility entry point. The application lives in app/AdminApp.jsx.
export { default } from "./app/AdminApp.jsx";

/*
import { useEffect, useMemo, useState } from "react";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");
const taka = (amount) => `৳${Number(amount || 0).toLocaleString("en-BD")}`;
const when = (value) => value ? new Date(value).toLocaleString("en-BD", { dateStyle: "medium", timeStyle: "short" }) : "—";

function Status({ value }) {
  const color = value === "accepted" ? "bg-emerald-100 text-emerald-700" : value === "rejected" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-800";
  return <span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${color}`}>{value}</span>;
}
function Modal({ title, children, close }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4" onMouseDown={close}><div className="max-h-[92vh] w-full max-w-2xl overflow-auto rounded-2xl bg-white p-6 shadow-2xl" onMouseDown={(event) => event.stopPropagation()}><div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-black text-slate-900">{title}</h2><button onClick={close} className="rounded-lg px-3 py-1 text-xl hover:bg-slate-100">×</button></div>{children}</div></div>;
}
function Login({ signedIn }) {
  const [identifier, setIdentifier] = useState(""); const [password, setPassword] = useState(""); const [error, setError] = useState(""); const [loading, setLoading] = useState(false);
  async function login(event) { event.preventDefault(); setLoading(true); setError(""); try { const response = await fetch(`${API_URL}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ identifier, password }) }); const data = await response.json(); if (!response.ok || !data.success || !data.token) throw new Error(data.message || "Login failed."); if (!['admin', 'manager'].includes(data.user?.role)) throw new Error("Only Admin or Manager accounts can access this panel."); sessionStorage.setItem("adminToken", data.token); sessionStorage.setItem("adminUser", JSON.stringify(data.user)); signedIn({ token: data.token, user: data.user }); } catch (err) { setError(err.message); } finally { setLoading(false); } }
  return <main className="grid min-h-screen place-items-center bg-slate-950 p-5"><form onSubmit={login} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl"><div className="mb-8 text-center"><p className="text-3xl">✦</p><h1 className="mt-2 text-3xl font-black text-slate-900">Selaigor</h1><p className="mt-1 text-sm text-slate-500">Admin & Manager Portal</p></div><label className="label">Email or phone<input value={identifier} onChange={(e) => setIdentifier(e.target.value)} required /></label><label className="label mt-4">Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>{error && <p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<button disabled={loading} className="btn-primary mt-6 w-full">{loading ? "Signing in…" : "Sign in"}</button></form></main>;
}

function ProductEditor({ product, categories, save, close }) {
  const [form, setForm] = useState({ categoryId: product?.category_id || "", title: product?.title || "", slug: product?.slug || "", description: product?.description || "", price: product?.price || "", stock: product?.stock || "", images: (product?.images || []).join("\n"), colors: (product?.colors || []).map((color) => `${color.name}|${color.code}`).join("\n") }); const [error, setError] = useState(""); const set = (key) => (event) => setForm({ ...form, [key]: event.target.value });
  async function submit(event) { event.preventDefault(); try { await save({ ...form, categoryId: Number(form.categoryId), price: Number(form.price), stock: Number(form.stock), images: form.images.split("\n").map((item) => item.trim()).filter(Boolean), colors: form.colors.split("\n").map((item) => item.split("|")).filter(([name, code]) => name?.trim() && code?.trim()).map(([name, code]) => ({ name: name.trim(), code: code.trim() })) }, product?.id); } catch (err) { setError(err.message); } }
  return <Modal title={product ? "Edit product" : "Add product"} close={close}><form onSubmit={submit} className="grid gap-4 sm:grid-cols-2"><label className="label">Category<select value={form.categoryId} onChange={set("categoryId")} required><option value="">Select category</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label><label className="label">Product name<input value={form.title} onChange={set("title")} required /></label><label className="label">Slug (optional)<input value={form.slug} onChange={set("slug")} placeholder="Generated from title" /></label><label className="label">Price<input type="number" min="0" step="0.01" value={form.price} onChange={set("price")} required /></label><label className="label">Stock<input type="number" min="0" value={form.stock} onChange={set("stock")} required /></label><label className="label sm:col-span-2">Description<textarea rows="3" value={form.description} onChange={set("description")} /></label><label className="label sm:col-span-2">Image URLs — one per line<textarea rows="3" value={form.images} onChange={set("images")} placeholder="/uploads/products/product.jpg" /></label><label className="label sm:col-span-2">Colors — Name|Hex, one per line<textarea rows="3" value={form.colors} onChange={set("colors")} placeholder="Navy|#172554" /></label>{error && <p className="sm:col-span-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<div className="flex justify-end gap-3 sm:col-span-2"><button type="button" className="btn-secondary" onClick={close}>Cancel</button><button className="btn-primary">Save product</button></div></form></Modal>;
}

function SizingProductEditor({ product, categories, profiles, save, close }) {
  const [form, setForm] = useState({ categoryId: product?.category_id || "", title: product?.title || "", slug: product?.slug || "", description: product?.description || "", price: product?.price || "", stock: product?.stock || "", images: (product?.images || []).join("\n"), colors: (product?.colors || []).map((color) => `${color.name}|${color.code}`).join("\n"), standardSizes: (product?.standardSizes || []).map((size) => typeof size === "string" ? size : size.label).join("\n"), supportsCustomMeasurement: Boolean(product?.supportsCustomMeasurement), measurementProfileId: product?.measurementProfileId || "" });
  const [error, setError] = useState(""); const set = (key) => (event) => setForm({ ...form, [key]: event.target.type === "checkbox" ? event.target.checked : event.target.value });
  async function submit(event) { event.preventDefault(); try { await save({ ...form, categoryId: Number(form.categoryId), price: Number(form.price), stock: Number(form.stock), images: form.images.split("\n").map((item) => item.trim()).filter(Boolean), colors: form.colors.split("\n").map((item) => item.split("|")).filter(([name, code]) => name?.trim() && code?.trim()).map(([name, code]) => ({ name: name.trim(), code: code.trim() })), standardSizes: form.standardSizes.split("\n").map((item) => item.trim()).filter(Boolean), measurementProfileId: form.supportsCustomMeasurement ? Number(form.measurementProfileId) : null }, product?.id); } catch (err) { setError(err.message); } }
  return <Modal title={product ? "Edit product" : "Add product"} close={close}><form onSubmit={submit} className="grid gap-4 sm:grid-cols-2"><label className="label">Category<select value={form.categoryId} onChange={set("categoryId")} required><option value="">Select category</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label><label className="label">Product name<input value={form.title} onChange={set("title")} required /></label><label className="label">Slug (optional)<input value={form.slug} onChange={set("slug")} placeholder="Generated from title" /></label><label className="label">Price<input type="number" min="0" step="0.01" value={form.price} onChange={set("price")} required /></label><label className="label">Stock<input type="number" min="0" value={form.stock} onChange={set("stock")} required /></label><label className="label sm:col-span-2">Description<textarea rows="3" value={form.description} onChange={set("description")} /></label><fieldset className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 sm:col-span-2"><legend className="px-1 text-sm font-bold text-indigo-800">Size availability</legend><label className="label">Standard sizes — one size per line<textarea rows="3" value={form.standardSizes} onChange={set("standardSizes")} placeholder={"XS\nS\nM\nL\nXL or 1-2 Years"} /></label><p className="mt-2 text-xs text-slate-500">Only these sizes will appear on the customer product page. Leave blank if this product has no ready/standard size.</p></fieldset><fieldset className="rounded-xl border border-fuchsia-100 bg-fuchsia-50/40 p-4 sm:col-span-2"><legend className="px-1 text-sm font-bold text-fuchsia-800">Custom measurement</legend><label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-slate-800"><input className="size-4" type="checkbox" checked={form.supportsCustomMeasurement} onChange={set("supportsCustomMeasurement")} /> Allow customers to submit custom measurements</label>{form.supportsCustomMeasurement && <label className="label mt-4">Measurement form profile<select value={form.measurementProfileId} onChange={set("measurementProfileId")} required><option value="">Select measurement profile</option>{profiles.map((profile) => <option value={profile.id} key={profile.id}>{profile.name} ({profile.audience})</option>)}</select><span className="mt-1 block text-xs font-normal text-slate-500">Customer will see the fields defined by this profile.</span></label>}</fieldset><label className="label sm:col-span-2">Image URLs — one per line<textarea rows="3" value={form.images} onChange={set("images")} placeholder="/uploads/products/product.jpg" /></label><label className="label sm:col-span-2">Colors — Name|Hex, one per line<textarea rows="3" value={form.colors} onChange={set("colors")} placeholder="Navy|#172554" /></label>{error && <p className="sm:col-span-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<div className="flex justify-end gap-3 sm:col-span-2"><button type="button" className="btn-secondary" onClick={close}>Cancel</button><button className="btn-primary">Save product</button></div></form></Modal>;
}

function OrderReview({ order, close, review }) {
  const [note, setNote] = useState(""); const [error, setError] = useState("");
  async function submit(status) { if (status === "rejected" && !note.trim()) return setError("Rejection note is required."); try { await review(order.id, status, note); close(); } catch (err) { setError(err.message); } }
  return <Modal title={`Review order #${order.id}`} close={close}><div className="space-y-5 text-sm"><div className="grid gap-2 rounded-xl bg-slate-50 p-4 sm:grid-cols-2"><p><b>Customer:</b> {order.customerName}</p><p><b>Phone:</b> {order.phone}</p><p><b>bKash number:</b> {order.paymentNumber}</p><p><b>Transaction ID:</b> <span className="font-mono font-bold">{order.transactionId}</span></p><p className="sm:col-span-2"><b>Address:</b> {order.deliveryAddress}</p></div><div><h3 className="mb-2 font-bold">Order items · {taka(order.totalAmount)}</h3>{order.items?.map((item) => <div className="flex justify-between border-t border-slate-100 py-3" key={item.id}><div><b>{item.title}</b><p className="text-xs text-slate-500">Qty {item.quantity}{item.color?.name ? ` · ${item.color.name}` : ""}{item.measurementSelection?.selectionType === "custom" ? " · Custom measurement" : ` · Size ${item.measurementSelection?.standardSize || "—"}`}</p></div><b>{taka(item.unitPrice * item.quantity)}</b></div>)}</div>{order.status === "pending" ? <><label className="label">Rejection note <span className="font-normal text-slate-400">(only needed for reject)</span><textarea rows="2" value={note} onChange={(e) => setNote(e.target.value)} /></label>{error && <p className="rounded-xl bg-rose-50 p-3 text-rose-700">{error}</p>}<div className="flex flex-wrap justify-end gap-3"><button className="btn-secondary" onClick={close}>Close</button><button className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white" onClick={() => submit("rejected")}>Reject</button><button className="btn-primary" onClick={() => submit("accepted")}>Verify payment & accept</button></div></> : <div className="flex justify-between rounded-xl bg-slate-50 p-4"><Status value={order.status} /><button className="btn-secondary" onClick={close}>Close</button></div>}</div></Modal>;
}

export default function AdminApp() {
  const [session, setSession] = useState(() => { try { const token = sessionStorage.getItem("adminToken"); const user = JSON.parse(sessionStorage.getItem("adminUser") || "null"); return token && user && ["admin", "manager"].includes(user.role) ? { token, user } : null; } catch { return null; } }); const [page, setPage] = useState("dashboard"); const [orders, setOrders] = useState([]); const [products, setProducts] = useState([]); const [categories, setCategories] = useState([]); const [profiles, setProfiles] = useState([]); const [users, setUsers] = useState([]); const [error, setError] = useState(""); const [notice, setNotice] = useState(""); const [loading, setLoading] = useState(false); const [product, setProduct] = useState(null); const [order, setOrder] = useState(null);
  const admin = session?.user.role === "admin";
  const request = async (path, options = {}) => { const response = await fetch(`${API_URL}${path}`, { ...options, headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.token}`, ...options.headers } }); const data = await response.json().catch(() => ({})); if (!response.ok || data.success === false) { if (response.status === 401) logout(); throw new Error(data.message || "Request failed."); } return data; };
  const load = async () => { if (!session) return; setLoading(true); setError(""); try { const jobs = [request("/orders/admin"), request("/products"), request("/categories"), request("/products/measurement-profiles")]; if (admin) jobs.push(request("/admin/users")); const [a, b, c, profileData, d] = await Promise.all(jobs); setOrders(a.data || []); setProducts(b.data || []); setCategories(c.data || []); setProfiles(profileData.data || []); if (admin) setUsers(d?.data || []); } catch (err) { setError(err.message); } finally { setLoading(false); } };
  useEffect(() => { load(); }, [session]); // eslint-disable-line react-hooks/exhaustive-deps
  function logout() { sessionStorage.removeItem("adminToken"); sessionStorage.removeItem("adminUser"); setSession(null); }
  async function saveProduct(body, id) { const result = await request(id ? `/products/${id}` : "/products", { method: id ? "PATCH" : "POST", body: JSON.stringify(body) }); setNotice(result.message || "Product saved."); setProduct(null); await load(); }
  async function review(id, status, note) { const result = await request(`/orders/admin/${id}`, { method: "PATCH", body: JSON.stringify({ status, ...(status === "rejected" ? { note } : {}) }) }); setNotice(result.message); await load(); }
  async function deleteProduct(id) { if (!confirm("Delete this product?")) return; try { const result = await request(`/products/${id}`, { method: "DELETE" }); setNotice(result.message); await load(); } catch (err) { setError(err.message); } }
  async function role(id, value) { try { const result = await request(`/admin/users/${id}/role`, { method: "PATCH", body: JSON.stringify({ role: value }) }); setNotice(result.message); await load(); } catch (err) { setError(err.message); } }
  async function deleteUser(id, name) { if (!confirm(`Delete ${name}?`)) return; try { const result = await request(`/admin/users/${id}`, { method: "DELETE" }); setNotice(result.message); await load(); } catch (err) { setError(err.message); } }
  const stats = useMemo(() => ({ pending: orders.filter((item) => item.status === "pending").length, accepted: orders.filter((item) => item.status === "accepted").length, revenue: orders.filter((item) => item.status === "accepted").reduce((sum, item) => sum + Number(item.totalAmount || 0), 0), stock: products.reduce((sum, item) => sum + Number(item.stock || 0), 0) }), [orders, products]);
  if (!session) return <Login signedIn={setSession} />;
  const nav = [ ["dashboard", "Dashboard"], ["orders", "Orders & Payments"], ["products", "Products"], ...(admin ? [["users", "Users"]] : []) ];
  return <main className="min-h-screen bg-slate-50"><aside className="fixed inset-y-0 hidden w-64 flex-col bg-slate-950 p-5 text-slate-300 md:flex"><div className="mb-10"><p className="text-2xl font-black text-white">Selaigor</p><p className="text-sm">Control Panel</p></div><nav className="space-y-2">{nav.map(([id, title]) => <button onClick={() => setPage(id)} key={id} className={`w-full rounded-xl px-4 py-3 text-left text-sm font-bold ${page === id ? "bg-indigo-600 text-white" : "hover:bg-slate-800"}`}>{title}</button>)}</nav><div className="mt-auto rounded-xl bg-slate-900 p-4"><b className="text-white">{session.user.name}</b><p className="mt-1 text-xs capitalize">{session.user.role}</p><button onClick={logout} className="mt-4 text-sm font-bold text-rose-300">Logout</button></div></aside><div className="md:pl-64"><header className="sticky top-0 z-20 flex items-center justify-between border-b bg-white px-5 py-4 md:px-8"><div><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">{session.user.role} workspace</p><h1 className="text-xl font-black text-slate-900">{nav.find(([id]) => id === page)?.[1]}</h1></div><div className="flex gap-2"><button className="btn-secondary" onClick={load}>{loading ? "Refreshing…" : "Refresh"}</button><button className="btn-secondary md:hidden" onClick={logout}>Logout</button></div></header><nav className="flex gap-2 overflow-auto border-b bg-white p-3 md:hidden">{nav.map(([id, title]) => <button key={id} onClick={() => setPage(id)} className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-bold ${page === id ? "bg-indigo-600 text-white" : "bg-slate-100"}`}>{title}</button>)}</nav><section className="p-5 md:p-8">{notice && <Alert text={notice} close={() => setNotice("")} color="emerald" />}{error && <Alert text={error} close={() => setError("")} color="rose" />}{page === "dashboard" && <Dashboard stats={stats} orders={orders} openOrders={() => setPage("orders")} />}{page === "orders" && <Orders orders={orders} select={setOrder} />}{page === "products" && <Products products={products} add={() => setProduct({})} edit={setProduct} remove={deleteProduct} />}{page === "users" && admin && <Users users={users} change={role} remove={deleteUser} />}</section></div>{product && <SizingProductEditor product={product.id ? product : null} categories={categories} profiles={profiles} save={saveProduct} close={() => setProduct(null)} />}{order && <OrderReview order={order} close={() => setOrder(null)} review={review} />}</main>;
}

function Alert({ text, close, color }) { const palette = color === "rose" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"; return <div className={`mb-5 flex justify-between rounded-xl p-4 text-sm ${palette}`}><span>{text}</span><button onClick={close}>×</button></div>; }
function Dashboard({ stats, orders, openOrders }) { const cards = [["Pending payments", stats.pending], ["Accepted orders", stats.accepted], ["Accepted revenue", taka(stats.revenue)], ["Total stock", stats.stock]]; return <><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([label, value]) => <article className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100" key={label}><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-black text-slate-900">{value}</p></article>)}</div><section className="mt-7 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100"><div className="mb-4 flex justify-between"><div><h2 className="font-bold">Latest orders</h2><p className="text-sm text-slate-500">Payment verification queue</p></div><button onClick={openOrders} className="font-bold text-indigo-600">All orders →</button></div><OrderTable orders={orders.slice(0, 6)} /></section></>; }
function OrderTable({ orders, select }) { return <div className="overflow-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="border-y text-xs uppercase text-slate-400"><tr><th className="py-3">Order</th><th>Customer</th><th>TxID</th><th>Total</th><th>Status</th>{select && <th />}</tr></thead><tbody>{orders.map((item) => <tr className="border-b border-slate-100" key={item.id}><td className="py-4 font-bold">#{item.id}<p className="mt-1 text-xs font-normal text-slate-400">{when(item.createdAt)}</p></td><td>{item.customerName}</td><td className="font-mono text-xs">{item.transactionId}</td><td className="font-bold">{taka(item.totalAmount)}</td><td><Status value={item.status} /></td>{select && <td><button className="btn-secondary !px-3 !py-2" onClick={() => select(item)}>Review</button></td>}</tr>)}{!orders.length && <tr><td colSpan="6" className="py-10 text-center text-slate-400">No orders found.</td></tr>}</tbody></table></div>; }
function Orders({ orders, select }) { return <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100"><h2 className="font-bold">Orders & payments</h2><p className="mb-5 mt-1 text-sm text-slate-500">Verify bKash transaction ID, then accept or reject pending orders.</p><OrderTable orders={orders} select={select} /></section>; }
function Products({ products, add, edit, remove }) { return <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100"><div className="mb-5 flex justify-between gap-4"><div><h2 className="font-bold">Product catalogue</h2><p className="mt-1 text-sm text-slate-500">Create, update and delete products.</p></div><button className="btn-primary" onClick={add}>+ Add product</button></div><div className="overflow-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="border-y text-xs uppercase text-slate-400"><tr><th className="py-3">Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead><tbody>{products.map((item) => <tr className="border-b border-slate-100" key={item.id}><td className="py-3"><div className="flex items-center gap-3">{item.images?.[0] ? <img className="size-11 rounded-lg object-cover" src={item.images[0]} alt="" /> : <div className="size-11 rounded-lg bg-slate-100" />}<div><b>{item.title}</b><p className="text-xs text-slate-400">#{item.id}</p></div></div></td><td>{item.category}</td><td>{taka(item.price)}</td><td>{item.stock}</td><td className="space-x-2"><button className="font-bold text-indigo-600" onClick={() => edit(item)}>Edit</button><button className="font-bold text-rose-600" onClick={() => remove(item.id)}>Delete</button></td></tr>)}</tbody></table></div></section>; }
function Users({ users, change, remove }) { return <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100"><h2 className="font-bold">User management</h2><p className="mb-5 mt-1 text-sm text-slate-500">Promote customers to manager, demote managers, or delete eligible accounts.</p><div className="overflow-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-y text-xs uppercase text-slate-400"><tr><th className="py-3">User</th><th>Contact</th><th>Orders</th><th>Spent</th><th>Role</th><th>Action</th></tr></thead><tbody>{users.map((user) => <tr className="border-b border-slate-100" key={user.id}><td className="py-3"><b>{user.name}</b><p className="text-xs text-slate-400">{when(user.created_at)}</p></td><td>{user.email}<p className="text-xs text-slate-400">{user.phone}</p></td><td>{user.orderCount}</td><td>{taka(user.totalSpent)}</td><td>{user.role === "admin" ? <Status value="admin" /> : <select value={user.role} onChange={(e) => change(user.id, e.target.value)}><option value="customer">Customer</option><option value="manager">Manager</option></select>}</td><td>{user.role !== "admin" && <button className="font-bold text-rose-600" onClick={() => remove(user.id, user.name)}>Delete</button>}</td></tr>)}</tbody></table></div></section>; }

/*

const API_URL = import.meta.env.VITE_API_URL;

function getSavedSession() {
  try {
    const token = sessionStorage.getItem("adminToken");
    const user = JSON.parse(
      sessionStorage.getItem("adminUser") || "null"
    );

    if (
      token &&
      user &&
      ["admin", "manager"].includes(user.role)
    ) {
      return { token, user };
    }
  } catch {
    sessionStorage.removeItem("adminToken");
    sessionStorage.removeItem("adminUser");
  }

  return null;
}

export default function App() {
  const [session, setSession] = useState(getSavedSession);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Login failed.");
      }

      if (!["admin", "manager"].includes(data.user?.role)) {
        throw new Error(
          "Access denied. Admin or Manager account required."
        );
      }

      if (!data.token) {
        throw new Error("Authentication token was not returned.");
      }

      const newSession = {
        token: data.token,
        user: data.user,
      };

      sessionStorage.setItem("adminToken", data.token);
      sessionStorage.setItem(
        "adminUser",
        JSON.stringify(data.user)
      );

      setSession(newSession);
      setPassword("");
    } catch (err) {
      setError(
        err.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    sessionStorage.removeItem("adminToken");
    sessionStorage.removeItem("adminUser");
    setSession(null);
    setIdentifier("");
    setPassword("");
    setError("");
  }

  if (session) {
    return (
      <main className="min-h-screen bg-slate-100 p-6">
        <header className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-slate-900">
            Selaigor Admin
          </h1>

          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
          >
            Logout
          </button>
        </header>

        <section className="mx-auto mt-12 max-w-6xl rounded-2xl bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-slate-900">
            Welcome, {session.user.name}
          </h2>

          <p className="mt-2 text-slate-600">
            Role: {session.user.role}
          </p>

          <p className="mt-6 text-slate-700">
            Your Admin Panel login is working. Next, we will
            build the protected dashboard and permissions.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-900">
            Selaigor
          </h1>

          <p className="mt-2 text-slate-500">
            Admin Panel Login
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label
              htmlFor="identifier"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email or phone
            </label>

            <input
              id="identifier"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
              placeholder="Enter email or phone"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
              placeholder="Enter password"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-slate-900 px-4 py-3 font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          Authorized Admin and Manager accounts only.
        </p>
      </section>
    </main>
  );
}
*/
