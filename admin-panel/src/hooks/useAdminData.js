import { useCallback, useEffect, useState } from "react";
import { request } from "../api/adminApi";

export function useAdminData(session, onUnauthorized) {
  const [data, setData] = useState({ orders: [], products: [], categories: [], profiles: [], users: [] });
  const [loading, setLoading] = useState(false); const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    if (!session) return;
    setLoading(true); setError("");
    try {
      const jobs = [request(session.token, "/orders/admin"), request(session.token, "/products"), request(session.token, "/categories"), request(session.token, "/products/measurement-profiles")];
      if (session.user.role === "admin") jobs.push(request(session.token, "/admin/users"));
      const [orders, products, categories, profiles, users] = await Promise.all(jobs);
      setData({ orders: orders.data || [], products: products.data || [], categories: categories.data || [], profiles: profiles.data || [], users: users?.data || [] });
    } catch (err) { if (/token|authentication|unauthorized/i.test(err.message)) onUnauthorized(); else setError(err.message); } finally { setLoading(false); }
  }, [session, onUnauthorized]);
  useEffect(() => { refresh(); }, [refresh]);
  return { ...data, loading, error, setError, refresh };
}
