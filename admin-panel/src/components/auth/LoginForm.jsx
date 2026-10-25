import { useState } from "react";
import {
  FiAlertCircle,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiLoader,
} from "react-icons/fi";
import { login } from "../../api/adminApi";

/**
 * LoginForm Component
 * Handles admin and manager authentication with secure session persistence.
 *
 * @param {Object} props
 * @param {Function} props.onLogin - Callback triggered with { token, user } on successful login
 */
export default function LoginForm({ onLogin }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmedIdentifier = identifier.trim();
    if (!trimmedIdentifier || !password) {
      setError("Please provide both email/phone and password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await login(trimmedIdentifier, password);

      // Persist session in sessionStorage for admin panel session continuity
      sessionStorage.setItem("adminToken", result.token);
      sessionStorage.setItem("adminUser", JSON.stringify(result.user));

      if (typeof onLogin === "function") {
        onLogin({ token: result.token, user: result.user });
      }
    } catch (err) {
      setError(err?.message || "Invalid credentials or unauthorized account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative grid min-h-screen place-items-center bg-slate-950 p-4 sm:p-6 overflow-hidden">
      {/* Background ambient decorative glows */}
      <div
        className="pointer-events-none absolute -top-40 -left-40 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-violet-600/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md">
        {/* Login Card */}
        <div className="rounded-3xl border border-slate-800/80 bg-white p-7 sm:p-9 shadow-2xl shadow-indigo-950/50">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className="mx-auto mb-3 flex size-26 items-center justify-center rounded-2xl ">
              <img src="/selaigor1.png"  alt="selaigor"  className="w-[700px] border-2 rounded-[1rem] border-gray-300"/>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              Selaigor
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500">
              Admin &amp; Manager Control Portal
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Identifier input */}
            <div>
              <label
                htmlFor="identifier"
                className="block text-sm font-semibold text-slate-700"
              >
                Email or phone
              </label>
              <div className="relative mt-1.5">
                <div
                  className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400"
                  aria-hidden="true"
                >
                  <FiMail className="size-4" />
                </div>
                <input
                  id="identifier"
                  type="text"
                  name="identifier"
                  autoComplete="username"
                  required
                  autoFocus
                  disabled={loading}
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="admin@selaigor.com or 017..."
                  className="!mt-0 !pl-10 !pr-3.5"
                />
              </div>
            </div>

            {/* Password input */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>
              </div>
              <div className="relative mt-1.5">
                <div
                  className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400"
                  aria-hidden="true"
                >
                  <FiLock className="size-4" />
                </div>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  required
                  disabled={loading}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="!mt-0 !pl-10 !pr-11"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600 focus:outline-none"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <FiEyeOff className="size-4" />
                  ) : (
                    <FiEye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700 animate-in fade-in"
              >
                <FiAlertCircle className="mt-0.5 size-4 shrink-0 text-rose-600" />
                <span className="leading-snug">{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary mt-6 flex w-full items-center justify-center gap-2 !py-3 shadow-lg shadow-indigo-600/25 active:scale-[0.99]"
            >
              {loading ? (
                <>
                  <FiLoader className="size-4 animate-spin" />
                  <span>Signing in…</span>
                </>
              ) : (
                <span>Sign in to Dashboard</span>
              )}
            </button>
          </form>

          {/* Security Note / Footer */}
          <div className="mt-6 border-t border-slate-100 pt-4 text-center">
            <p className="text-xs text-slate-400">
              Restricted area. Only authorized administrators and managers are
              permitted.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
