
"use client";
import api from "@/lib/axios";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiPhone,
} from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import Image from "next/image";
import { getPostAuthDestination } from "@/lib/authNavigation";

export default function LoginForm() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const [showSuccess, setShowSuccess] = useState(false);
  const [nextPath, setNextPath] = useState("");

  const clearForm = () => {
    setIdentifier("");
    setPassword("");
    setShowPassword(false);
    setShowSuccess(false);
    setError("");
  };

  useEffect(() => {
    if (pathname !== "/login") clearForm();
  }, [pathname]);

  useEffect(() => {
    const destination = new URLSearchParams(window.location.search).get("next");
    if (destination?.startsWith("/") && !destination.startsWith("//")) {
      setNextPath(destination);
    }
  }, []);

  useEffect(() => {
    window.addEventListener("auth:logged-out", clearForm);
    return () => window.removeEventListener("auth:logged-out", clearForm);
  }, []);

  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    identifier.trim()
  );

  const normalizedPhone = identifier.replace(/[\s-]/g, "");
  const isPhone = /^(?:\+?88)?01[3-9]\d{8}$/.test(
    normalizedPhone
  );

 
const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");

  if (loading) return;

  const cleanIdentifier = identifier.trim();

  if (!isEmail && !isPhone) {
    setError("সঠিক মোবাইল নম্বর অথবা ইমেইল দিন।");
    return;
  }

  if (!password) {
    setError("আপনার পাসওয়ার্ড দিন।");
    return;
  }

  setLoading(true);

  try {
    const loginIdentifier = isEmail
      ? cleanIdentifier.toLowerCase()
      : normalizedPhone.replace(/^\+?88/, "");

    const response = await api.post("/auth/login", {
      identifier: loginIdentifier,
      password,
    });

    const { token, user } = response.data;

    if (!token || !user) {
      throw new Error("সার্ভার থেকে সঠিক login response পাওয়া যায়নি।");
    }

    // Temporary storage for this integration step.
    // We will improve token storage security next.
    sessionStorage.setItem("authToken", token);
    sessionStorage.setItem("authUser", JSON.stringify(user));
    window.dispatchEvent(new Event("auth:changed"));

    setShowSuccess(true);
  } catch (error) {
    if (error.response) {
      setError(
        error.response.data?.message ||
          "লগইন করা যায়নি। আবার চেষ্টা করুন।"
      );
    } else if (error.code === "ECONNABORTED") {
      setError("সার্ভারের উত্তর পেতে দেরি হচ্ছে। আবার চেষ্টা করুন।");
    } else {
      setError(
        error.message ||
          "সার্ভারের সঙ্গে সংযোগ করা যাচ্ছে না।"
      );
    }
  } finally {
    setLoading(false);
  }
};

  const handleSocialLogin = (provider) => {
    setError(`${provider} login এখনো configure করা হয়নি।`);
  };

  const handleGoToProfile = () => {
    setShowSuccess(false);
    router.replace(getPostAuthDestination("/profile"));
  };

  return (
    <section className="w-full">
      
        {showSuccess && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="login-success-title"
              className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-2xl"
            >
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-9 w-9 text-green-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>

              <h2
                id="login-success-title"
                className="text-2xl font-bold text-gray-900"
              >
                You logged in successfully!
              </h2>

              <p className="mt-3 text-sm text-gray-500">
                Welcome back! Your account is ready.
              </p>

              <button
                type="button"
                onClick={handleGoToProfile}
                className="mt-7 w-full rounded-xl bg-rose-700 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-rose-800"
              >
                {nextPath ? "Continue" : "Go to Profile"}
              </button>
            </div>
          </div>
        )}

      <div className="mx-auto w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-8 text-center">
       
           <Link
            href="/"
            className="flex items-center justify-center"
          >
            <Image src="/selaigor1.png" width={100} height={100} alt="selaigor"
            className="border-2 border-gray-300 rounded-[1rem]"
            />
          </Link>
            <p className="mb-2 mt-4 text-md font-semibold uppercase tracking-[0.3em] text-rose-500">
            Welcome Back
          </p>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            আপনার অ্যাকাউন্টে লগইন করে কেনাকাটা চালিয়ে যান।
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="identifier"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Mobile Number or Email
            </label>

            <div className="flex items-center gap-3 rounded-lg border border-gray-200 px-4 transition focus-within:border-rose-400">
              {isEmail ? (
                <FiMail className="shrink-0 text-gray-400" />
              ) : (
                <FiPhone className="shrink-0 text-gray-400" />
              )}

              <input
                id="identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="01XXXXXXXXX or email@example.com"
                className="w-full py-3.5 text-sm outline-none"
                required
              />
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <label
                htmlFor="password"
                className="text-sm font-medium text-gray-700"
              >
                Password
              </label>

              <Link
                href="/forgot-password"
                className="text-xs font-medium text-rose-600 hover:text-rose-700"
              >
                Forgot Password?
              </Link>
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-gray-200 px-4 transition focus-within:border-rose-400">
              <FiLock className="shrink-0 text-gray-400" />

              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full py-3.5 text-sm outline-none"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                className="shrink-0 text-gray-400 hover:text-gray-700"
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-gray-900 py-3.5 text-sm font-semibold text-white transition hover:bg-rose-600 disabled:opacity-60 cursor-pointer"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-4">
          <div className="h-px flex-1 bg-gray-200" />
          <span className="text-xs text-gray-400">
            OR CONTINUE WITH
          </span>
          <div className="h-px flex-1 bg-gray-200" />
        </div>

        <div className="grid grid-cols-1 gap-3">
          <button
            type="button"
            onClick={() => handleSocialLogin("Google")}
            className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 py-3 text-sm font-medium
             text-gray-700 transition hover:bg-gray-50 cursor-pointer"
          >
            <FcGoogle size={19} />
            Google
          </button>
        </div>

        <p className="mt-7 text-center text-sm text-gray-500">
          Don't have an account?{" "}
          <Link
            href={nextPath ? `/signup?next=${encodeURIComponent(nextPath)}` : "/signup"}
            className="font-semibold text-rose-600 hover:text-rose-700"
          >
            Create Account
          </Link>
        </p>
      </div>
    </section>
  );
}
