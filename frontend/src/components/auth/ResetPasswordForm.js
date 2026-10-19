"use client";

import Link from "next/link";
import { useState } from "react";
import api from "@/lib/axios";

export default function ResetPasswordForm({ token }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isReset, setIsReset] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (password !== confirmPassword) {
      setError("দুটি password মিলছে না।");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/reset-password", {
        token,
        password,
      });
      setMessage(
        response.data?.message ||
          "Password reset হয়েছে। নতুন password দিয়ে login করুন।",
      );
      setPassword("");
      setConfirmPassword("");
      setIsReset(true);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Password reset করা যায়নি। লিংকটি মেয়াদোত্তীর্ণ হলে নতুন reset link চান।",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-gray-900">Set a new password</h1>
      <p className="mt-3 text-sm leading-6 text-gray-600">
        নতুন password অন্তত ৮ অক্ষরের হতে হবে।
      </p>

      {!token ? (
        <div className="mt-6 space-y-5">
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">
            Reset link-টি অসম্পূর্ণ। নতুন করে password reset link চান।
          </p>
          <Link
            className="block w-full rounded-lg bg-gray-900 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-rose-700"
            href="/forgot-password"
          >
            Request a new reset link
          </Link>
        </div>
      ) : isReset ? (
        <div className="mt-6 space-y-5">
          <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
            {message}
          </p>
          <Link
            className="block w-full rounded-lg bg-gray-900 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-rose-700"
            href="/login"
          >
            Go to login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label
              htmlFor="new-password"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              New password
            </label>
            <input
              id="new-password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-rose-400"
              placeholder="At least 8 characters"
            />
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Confirm new password
            </label>
            <input
              id="confirm-password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-rose-400"
              placeholder="Enter the password again"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-gray-900 py-3.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Updating password..." : "Reset password"}
          </button>
        </form>
      )}
    </section>
  );
}
