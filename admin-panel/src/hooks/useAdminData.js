import { useCallback, useEffect, useState } from "react";
import { request } from "../api/adminApi";

/**
 * Custom hook to fetch and maintain all admin panel data
 *
 * @param {Object} session - Logged in session containing token and user info
 * @param {Function} onUnauthorized - Handler when token expires or session becomes invalid
 */
export function useAdminData(session, onUnauthorized) {
  const [data, setData] = useState({
    orders: [],
    products: [],
    categories: [],
    profiles: [],
    users: [],
    newsletterSubscribers: [],
    heroSlides: [],
    howItWorks: null,
    footer: null,
    adminProfile: null,
    logoUrl: "/selaigor1.png",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!session?.token) return;

    setLoading(true);
    setError("");

    try {
      const jobs = [
        request(session.token, "/orders/admin"),
        request(session.token, "/products"),
        request(session.token, "/categories"),
        request(session.token, "/products/measurement-profiles"),
      ];

      const adminJobs =
        session?.user?.role === "admin"
          ? Promise.all([
              request(session.token, "/hero/admin"),
              request(session.token, "/how-it-works"),
              request(session.token, "/footer"),
              request(session.token, "/admin/users"),
              request(session.token, "/admin/newsletter-subscribers"),
              request(session.token, "/admin/profile").catch(() => ({ data: null })),
            ])
          : Promise.resolve([null, null, null, null, null, null]);

      const [baseResults, adminResults] = await Promise.all([
        Promise.all(jobs),
        adminJobs,
      ]);
      const [ordersRes, productsRes, categoriesRes, profilesRes] = baseResults;
      const [heroRes, howItWorksRes, footerRes, usersRes, subscribersRes, profileRes] = adminResults;

      /*
       * Configuration content and account management are admin-only.
       * Managers only load the data needed for dashboard, orders and products.
       */
      setData({
        orders: ordersRes.data || [],
        products: productsRes.data || [],
        categories: categoriesRes.data || [],
        profiles: profilesRes.data || [],
        users: usersRes?.data || [],
        newsletterSubscribers: subscribersRes?.data || [],
        heroSlides: heroRes?.data || [],
        howItWorks: howItWorksRes?.data || null,
        footer: footerRes?.data || null,
        adminProfile: profileRes?.data || null,
        logoUrl: profileRes?.data?.settings?.logoUrl || "/selaigor1.png",
      });
    } catch (err) {
      if (/token|authentication|unauthorized/i.test(err?.message || "")) {
        if (typeof onUnauthorized === "function") {
          onUnauthorized();
        }
      } else {
        setError(err?.message || "Failed to load dashboard data.");
      }
    } finally {
      setLoading(false);
    }
  }, [session, onUnauthorized]);

  useEffect(() => {
    // Initial fetch on mount or when session changes
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  return {
    ...data,
    loading,
    error,
    setError,
    refresh,
  };
}
