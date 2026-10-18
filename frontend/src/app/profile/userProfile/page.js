"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";

const UserProfile = () => {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      const token = sessionStorage.getItem("authToken");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const response = await api.get("/auth/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setUser(response.data.user);
      } catch (err) {
        if (err.response?.status === 401) {
          sessionStorage.removeItem("authToken");
          sessionStorage.removeItem("authUser");
          router.replace("/login");
          return;
        }

        setError(
          err.response?.data?.message ||
            "Profile load করা যায়নি। আবার চেষ্টা করো।"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  const handleLogout = () => {
    sessionStorage.removeItem("authToken");
    sessionStorage.removeItem("authUser");
    router.replace("/login");
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-600">Loading profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-lg p-8 text-center">
        <p className="text-red-600">{error}</p>
        <button
          onClick={() => router.refresh()}
          className="mt-4 rounded-lg bg-rose-700 px-5 py-2 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!user) return null;

  return (
    <section className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl bg-white shadow-lg">
        <div className="bg-rose-700 px-6 py-10 text-center text-white">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white text-3xl font-bold text-rose-700">
            {(user.name || user.fullName || user.email || "U")
              .charAt(0)
              .toUpperCase()}
          </div>

          <h1 className="mt-4 text-2xl font-bold">
            {user.name || user.fullName || "My Profile"}
          </h1>

          <p className="mt-1 text-sm text-rose-100">
            Welcome to your account!
          </p>
        </div>

        <div className="space-y-5 p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-gray-800">
            Personal Information
          </h2>

          <div className="rounded-xl border border-gray-200 p-4">
            <p className="text-sm text-gray-500">Full Name</p>
            <p className="mt-1 font-medium text-gray-900">
              {user.name || user.fullName || "Not provided"}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 p-4">
            <p className="text-sm text-gray-500">Email Address</p>
            <p className="mt-1 break-all font-medium text-gray-900">
              {user.email || "Not provided"}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 p-4">
            <p className="text-sm text-gray-500">Phone Number</p>
            <p className="mt-1 font-medium text-gray-900">
              {user.phone || user.phoneNumber || "Not provided"}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="w-full rounded-xl bg-rose-700 px-5 py-3 font-semibold text-white transition hover:bg-rose-800"
          >
            Logout
          </button>
        </div>
      </div>
    </section>
  );
};

export default UserProfile;