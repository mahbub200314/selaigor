import { useState } from "react";
import { login } from "../../api/adminApi";

export default function LoginForm({ onLogin }) {
  const [identifier, setIdentifier] = useState(""); const [password, setPassword] = useState(""); const [error, setError] = useState(""); const [loading, setLoading] = useState(false);
  async function submit(event) { event.preventDefault(); setLoading(true); setError(""); try { const result = await login(identifier, password); sessionStorage.setItem("adminToken", result.token); sessionStorage.setItem("adminUser", JSON.stringify(result.user)); onLogin({ token: result.token, user: result.user }); } catch (err) { setError(err.message); } finally { setLoading(false); } }
  return <main className="grid min-h-screen place-items-center bg-slate-950 p-5"><form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl"><div className="mb-8 text-center"><p className="text-3xl">✦</p><h1 className="mt-2 text-3xl font-black text-slate-900">Selaigor</h1><p className="mt-1 text-sm text-slate-500">Admin & Manager Portal</p></div><label className="label">Email or phone<input value={identifier} onChange={(e) => setIdentifier(e.target.value)} required /></label><label className="label mt-4">Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>{error && <p className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<button className="btn-primary mt-6 w-full" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button></form></main>;
}
