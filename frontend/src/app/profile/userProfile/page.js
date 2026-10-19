"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FiCamera, FiCheck, FiEdit2, FiLogOut, FiX } from "react-icons/fi";
import api from "@/lib/axios";

const defaultAvatar = "/default-avatar.svg";
const imageUrl = (image) => {
  if (!image) return defaultAvatar;
  if (/^https?:\/\//i.test(image) || image.startsWith("data:")) return image;
  return `${(api.defaults.baseURL || "").replace(/\/api\/?$/, "")}${image}`;
};

const UserProfile = () => {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [draft, setDraft] = useState({ name: "", phone: "" });
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [notice, setNotice] = useState("");
  const fileInput = useRef(null);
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

        const profileUser = response.data.user;
        setUser(profileUser);
        setDraft({ name: profileUser.name || "", phone: profileUser.phone || "" });
        sessionStorage.setItem("authUser", JSON.stringify(profileUser));
        window.dispatchEvent(new Event("auth:changed"));
      } catch (err) {
        if (err.response?.status === 401) {
          sessionStorage.removeItem("authToken");
          sessionStorage.removeItem("authUser");
          window.dispatchEvent(new Event("auth:logged-out"));
          window.dispatchEvent(new Event("auth:changed"));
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
    window.dispatchEvent(new Event("auth:logged-out"));
    window.dispatchEvent(new Event("auth:changed"));
    router.replace("/login");
  };

  const choosePhoto = (event) => {
    const selected = event.target.files?.[0];
    if (!selected) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type) || selected.size > 5 * 1024 * 1024) {
      setError("JPG, PNG অথবা WebP ফাইল দিন (সর্বোচ্চ 5 MB)।");
      return;
    }
    setError("");
    setPhoto(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const cancelEdit = () => {
    setDraft({ name: user.name || "", phone: user.phone || "" });
    setPhoto(null);
    setPreview("");
    setError("");
    setEditing(false);
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    const token = sessionStorage.getItem("authToken");
    if (!token) return router.replace("/login");
    setSaving(true); setError(""); setNotice("");
    try {
      const form = new FormData();
      form.append("name", draft.name);
      form.append("phone", draft.phone);
      if (photo) form.append("profileImage", photo);
      const response = await api.patch("/auth/profile", form, { headers: { Authorization: `Bearer ${token}` } });
      setUser(response.data.user);
      setDraft({ name: response.data.user.name || "", phone: response.data.user.phone || "" });
      sessionStorage.setItem("authUser", JSON.stringify(response.data.user));
      window.dispatchEvent(new Event("auth:changed"));
      setPhoto(null); setPreview(""); setEditing(false); setNotice("প্রোফাইল সফলভাবে আপডেট হয়েছে।");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "প্রোফাইল আপডেট করা যায়নি। আবার চেষ্টা করুন।");
    } finally { setSaving(false); }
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

  const avatar = preview || imageUrl(user.profile_image || user.profileImage);
  const fieldClass = "mt-2 w-full rounded-lg border border-beige bg-cream px-4 py-3 text-plum outline-none focus:border-rose-gold focus:ring-2 focus:ring-rose-gold/20 disabled:cursor-default disabled:border-transparent disabled:bg-beige/50";
  return <main className="min-h-screen bg-[#f4f0eb] px-4 py-10 sm:py-16"><section className="mx-auto max-w-4xl overflow-hidden rounded-2xl bg-white shadow-[0_20px_55px_rgba(74,24,48,0.12)]"><div className="grid md:grid-cols-[260px_1fr]">
    <aside className="flex flex-col items-center justify-center bg-plum px-8 py-10 text-center text-white"><div className="relative"><img src={avatar} alt="Profile" className="h-32 w-32 rounded-full border-4 border-white/80 object-cover shadow-lg" onError={(e) => { e.currentTarget.src = defaultAvatar; }} />{editing && <button type="button" onClick={() => fileInput.current?.click()} className="absolute bottom-1 right-0 grid h-10 w-10 place-items-center rounded-full bg-rose-gold shadow"><FiCamera /></button>}</div><input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} className="hidden" /><h2 className="mt-5 text-xl font-semibold">{user.name || "My Profile"}</h2><p className="mt-1 text-sm text-white/70">Your Selaigor account</p>{editing && <button type="button" onClick={() => fileInput.current?.click()} className="mt-5 text-sm underline underline-offset-4">Change photo</button>}</aside>
    <div className="p-6 sm:p-9"><div className="flex items-start justify-between gap-4"><div><p className="text-sm font-medium uppercase tracking-[.18em] text-rose-gold">Account</p><h1 className="mt-1 text-3xl font-bold text-plum">My Profile</h1></div>{!editing ? <button onClick={() => { setNotice(""); setError(""); setEditing(true); }} className="inline-flex items-center gap-2 rounded-lg border border-burgundy px-4 py-2 text-sm font-semibold text-burgundy hover:bg-burgundy hover:text-white"><FiEdit2 /> Edit</button> : <button onClick={cancelEdit} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-plum/70"><FiX /> Cancel</button>}</div>
      {notice && <p className="mt-6 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</p>}{error && <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <form onSubmit={saveProfile} className="mt-8 space-y-6"><label className="block text-xs font-bold uppercase tracking-wider text-plum/60">Name<input disabled={!editing} required minLength="3" maxLength="100" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={fieldClass} /></label><div className="grid gap-6 sm:grid-cols-2"><label className="block text-xs font-bold uppercase tracking-wider text-plum/60">Phone<input disabled={!editing} required value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} className={fieldClass} /></label><label className="block text-xs font-bold uppercase tracking-wider text-plum/60">Email address<input disabled value={user.email || "Not provided"} className={fieldClass} /></label></div>{editing && <div className="flex justify-end"><button disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-burgundy px-5 py-3 font-semibold text-white disabled:opacity-60"><FiCheck /> {saving ? "Saving..." : "Save changes"}</button></div>}</form>
      <div className="mt-8 border-t border-beige pt-6"><button onClick={handleLogout} className="inline-flex items-center gap-2 text-sm font-semibold text-burgundy"><FiLogOut /> Logout</button></div></div>
  </div></section></main>;
};

export default UserProfile;
