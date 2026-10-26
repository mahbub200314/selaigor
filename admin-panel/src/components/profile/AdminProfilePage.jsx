import { useState } from "react";
import {
  FiAlertCircle,
  FiCheck,
  FiCheckCircle,
  FiCopy,
  FiEye,
  FiEyeOff,
  FiImage,
  FiKey,
  FiLock,
  FiMail,
  FiPhone,
  FiRefreshCw,
  FiShield,
  FiUploadCloud,
  FiUser,
  FiXCircle,
} from "react-icons/fi";
import {
  getApiAssetUrl,
  updateManagerCredentials,
  uploadWebsiteLogo,
} from "../../api/adminApi";
import { dateTime } from "../../lib/format";

/**
 * AdminProfilePage Component
 * Provides complete admin profile overview, manager credentials viewing & reset,
 * detailed manager permissions breakdown, and live website logo upload.
 */
export default function AdminProfilePage({
  session,
  profileData,
  onRefresh,
  onLogoUpdated,
}) {
  const admin = profileData?.admin || {
    name: session?.user?.name || "Administrator",
    email: session?.user?.email || "admin@selaigor.com",
    role: "admin",
  };

  const managers = profileData?.managers || [];
  const currentManager = managers[0] || null;

  // Manager credentials form state
  const [managerId, setManagerId] = useState(currentManager?.id || "");
  const [managerEmail, setManagerEmail] = useState(currentManager?.email || "");
  const [managerName, setManagerName] = useState(currentManager?.name || "");
  const [managerPhone, setManagerPhone] = useState(currentManager?.phone || "");
  const [managerPassword, setManagerPassword] = useState("");
  const [showManagerPassword, setShowManagerPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [copiedField, setCopiedField] = useState("");
  const [savingManager, setSavingManager] = useState(false);
  const [managerSuccess, setManagerSuccess] = useState("");
  const [managerError, setManagerError] = useState("");

  // Logo upload state
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoSuccess, setLogoSuccess] = useState("");
  const [logoError, setLogoError] = useState("");

  const activeLogo = profileData?.settings?.logoUrl || "/selaigor1.png";

  // Permissions list
  const availablePermissions = profileData?.availablePermissions || [];
  const managerPermissions = profileData?.managerPermissions || [
    "dashboard",
    "orders",
    "products",
    "categories",
    "size_guide",
  ];

  // Helper: Copy text to clipboard
  const copyToClipboard = (text, fieldName) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(""), 2000);
  };

  // Helper: Generate strong random password
  const generateStrongPassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
    const symbols = "@#$&!";
    let generated = "";
    for (let i = 0; i < 8; i++) {
      generated += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    generated += symbols.charAt(Math.floor(Math.random() * symbols.length));
    generated += Math.floor(100 + Math.random() * 900);
    setManagerPassword(generated);
    setShowManagerPassword(true);
  };

  // Handle Manager Credentials Update
  const handleSaveManager = async (e) => {
    e.preventDefault();
    setManagerError("");
    setManagerSuccess("");

    if (!managerEmail.trim()) {
      setManagerError("Please provide a valid manager email.");
      return;
    }

    if (managerPassword && managerPassword.trim().length < 6) {
      setManagerError("New password must be at least 6 characters long.");
      return;
    }

    setSavingManager(true);
    try {
      const result = await updateManagerCredentials(session.token, {
        managerId: managerId || undefined,
        email: managerEmail.trim(),
        password: managerPassword ? managerPassword.trim() : undefined,
        name: managerName.trim() || undefined,
        phone: managerPhone.trim() || undefined,
      });

      setManagerSuccess(
        result.message || "Manager credentials updated successfully."
      );
      setManagerPassword("");
      if (onRefresh) await onRefresh();
    } catch (err) {
      setManagerError(err?.message || "Failed to update manager credentials.");
    } finally {
      setSavingManager(false);
    }
  };

  // Handle Logo File Selection
  const handleSelectLogo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setLogoError("Logo file must be 5 MB or smaller.");
      return;
    }

    setLogoError("");
    setLogoSuccess("");
    setLogoFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      setLogoPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Handle Logo Upload
  const handleUploadLogo = async () => {
    if (!logoFile) {
      setLogoError("Please choose an image file first.");
      return;
    }

    setUploadingLogo(true);
    setLogoError("");
    setLogoSuccess("");

    try {
      const result = await uploadWebsiteLogo(session.token, logoFile);
      setLogoSuccess("Website logo updated successfully! New logo is active.");
      setLogoFile(null);
      setLogoPreview("");
      if (onLogoUpdated) onLogoUpdated(result.logoUrl);
      if (onRefresh) await onRefresh();
    } catch (err) {
      setLogoError(err?.message || "Failed to upload website logo.");
    } finally {
      setUploadingLogo(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Admin Identity Card */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 p-6 sm:p-8 text-white shadow-xl shadow-slate-950/20">
        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <div className="relative flex size-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-400 text-white shadow-lg shadow-indigo-500/30 ring-4 ring-white/10">
              <FiShield className="size-10" />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-black tracking-tight text-white sm:text-2xl">
                  {admin.name}
                </h1>
                <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-indigo-300 ring-1 ring-indigo-400/30">
                  Super Administrator
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-300">
                <span className="flex items-center gap-1.5">
                  <FiMail className="size-3.5 text-indigo-400" />
                  {admin.email || session?.user?.email}
                </span>

                {admin.phone && (
                  <span className="flex items-center gap-1.5">
                    <FiPhone className="size-3.5 text-indigo-400" />
                    {admin.phone}
                  </span>
                )}

                {admin.created_at && (
                  <span className="text-slate-400">
                    Created {dateTime(admin.created_at)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald-400 backdrop-blur-sm">
              <span className="size-2 rounded-full bg-emerald-400 animate-pulse" />
              Full System Access
            </span>
          </div>
        </div>

        {/* Ambient background decoration */}
        <div className="pointer-events-none absolute -right-10 -top-10 size-60 rounded-full bg-indigo-600/10 blur-3xl" />
      </section>

      {/* Grid: Manager Credentials & Website Logo */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* 2. Manager Credentials Card */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <FiKey className="size-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                    Manager Credentials & Access
                  </h2>
                  <p className="text-xs text-slate-500">
                    View active manager login details and set new email & password.
                  </p>
                </div>
              </div>
            </div>

            {/* Current Manager Details Box */}
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4.5 mb-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                  Current Active Manager Account
                </span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                  Active
                </span>
              </div>

              {currentManager ? (
                <div className="space-y-3">
                  {/* Manager Name */}
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FiUser className="size-3.5 text-indigo-500" /> Manager Name:
                    </span>
                    <span className="font-bold text-slate-900">
                      {currentManager.name || "Store Manager"}
                    </span>
                  </div>

                  {/* Manager Email */}
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FiMail className="size-3.5 text-indigo-500" /> Email:
                    </span>
                    <div className="flex items-center gap-2">
                      <code className="rounded bg-white px-2 py-1 font-mono text-xs font-bold text-slate-800 border border-slate-200">
                        {currentManager.email}
                      </code>
                      <button
                        type="button"
                        onClick={() =>
                          copyToClipboard(currentManager.email, "email")
                        }
                        title="Copy email"
                        className="rounded p-1 text-slate-400 hover:bg-white hover:text-indigo-600 transition"
                      >
                        {copiedField === "email" ? (
                          <FiCheck className="size-3.5 text-emerald-600" />
                        ) : (
                          <FiCopy className="size-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Manager Password */}
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                      <FiLock className="size-3.5 text-indigo-500" /> Password:
                    </span>
                    <div className="flex items-center gap-2">
                      <code className="rounded bg-white px-2 py-1 font-mono text-xs font-bold text-slate-800 border border-slate-200">
                        {currentManager.plainPassword
                          ? showCurrentPassword
                            ? currentManager.plainPassword
                            : "••••••••••••"
                          : "Encrypted (Set new below)"}
                      </code>

                      {currentManager.plainPassword && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setShowCurrentPassword(!showCurrentPassword)
                            }
                            title={showCurrentPassword ? "Hide password" : "Show password"}
                            className="rounded p-1 text-slate-400 hover:bg-white hover:text-indigo-600 transition"
                          >
                            {showCurrentPassword ? (
                              <FiEyeOff className="size-3.5" />
                            ) : (
                              <FiEye className="size-3.5" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              copyToClipboard(
                                currentManager.plainPassword,
                                "password"
                              )
                            }
                            title="Copy password"
                            className="rounded p-1 text-slate-400 hover:bg-white hover:text-indigo-600 transition"
                          >
                            {copiedField === "password" ? (
                              <FiCheck className="size-3.5 text-emerald-600" />
                            ) : (
                              <FiCopy className="size-3.5" />
                            )}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  No manager account has been configured yet. Use the form below to
                  create manager login credentials.
                </p>
              )}
            </div>

            {/* Replace Credentials Form */}
            <form onSubmit={handleSaveManager} className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Set New Email & Password for Manager
                </h3>
                <button
                  type="button"
                  onClick={generateStrongPassword}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-700 underline flex items-center gap-1 cursor-pointer"
                >
                  🎲 Auto-Generate Password
                </button>
              </div>

              {managerSuccess && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-800">
                  <FiCheckCircle className="size-4 shrink-0 text-emerald-600" />
                  <span>{managerSuccess}</span>
                </div>
              )}

              {managerError && (
                <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-800">
                  <FiAlertCircle className="size-4 shrink-0 text-rose-600" />
                  <span>{managerError}</span>
                </div>
              )}

              {/* Manager Name */}
              <div>
                <label className="label">Manager Display Name</label>
                <input
                  type="text"
                  value={managerName}
                  onChange={(e) => setManagerName(e.target.value)}
                  placeholder="e.g. Selaigor Store Manager"
                  className="mt-1 text-sm"
                />
              </div>

              {/* Manager Email */}
              <div>
                <label className="label">
                  Manager Email <span className="text-rose-500">*</span>
                </label>
                <div className="relative mt-1">
                  <FiMail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                  <input
                    type="email"
                    value={managerEmail}
                    onChange={(e) => setManagerEmail(e.target.value)}
                    placeholder="manager@selaigor.com"
                    required
                    className="!mt-0 !pl-10 text-sm"
                  />
                </div>
              </div>

              {/* Manager Password */}
              <div>
                <label className="label">
                  New Password <span className="text-slate-400">(leave blank to keep current)</span>
                </label>
                <div className="relative mt-1">
                  <FiLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                  <input
                    type={showManagerPassword ? "text" : "password"}
                    value={managerPassword}
                    onChange={(e) => setManagerPassword(e.target.value)}
                    placeholder="Set new manager password (min 6 chars)"
                    className="!mt-0 !pl-10 !pr-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowManagerPassword(!showManagerPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    title={showManagerPassword ? "Hide" : "Show"}
                  >
                    {showManagerPassword ? (
                      <FiEyeOff className="size-4" />
                    ) : (
                      <FiEye className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingManager}
                className="btn-primary w-full flex items-center justify-center gap-2 !py-2.5 text-sm font-bold shadow-md shadow-indigo-600/20"
              >
                {savingManager ? (
                  <>
                    <FiRefreshCw className="size-4 animate-spin" />
                    <span>Saving Credentials…</span>
                  </>
                ) : (
                  <>
                    <FiCheck className="size-4" />
                    <span>Save & Update Manager Credentials</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </section>

        {/* 3. Website Logo & Brand Customization Card */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <FiImage className="size-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                    Website Brand Logo
                  </h2>
                  <p className="text-xs text-slate-500">
                    Change the website logo displayed in navigation and brand assets.
                  </p>
                </div>
              </div>
            </div>

            {logoSuccess && (
              <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-800">
                <FiCheckCircle className="size-4 shrink-0 text-emerald-600" />
                <span>{logoSuccess}</span>
              </div>
            )}

            {logoError && (
              <div className="mb-4 flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-800">
                <FiAlertCircle className="size-4 shrink-0 text-rose-600" />
                <span>{logoError}</span>
              </div>
            )}

            {/* Current Logo Preview */}
            <div className="mb-6">
              <label className="label mb-2">Current Active Logo</label>
              <div className="flex items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-900 p-6">
                <img
                  src={getApiAssetUrl(activeLogo)}
                  alt="Website brand logo"
                  className="max-h-16 w-auto object-contain rounded-lg drop-shadow"
                  onError={(e) => {
                    e.currentTarget.src = "/selaigor1.png";
                  }}
                />
              </div>
            </div>

            {/* Upload New Logo Area */}
            <div className="space-y-4">
              <label className="label">Upload New Logo (PNG, JPG, WebP, SVG)</label>

              <div className="relative">
                <input
                  type="file"
                  id="logo-upload-input"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleSelectLogo}
                  className="hidden"
                />

                <label
                  htmlFor="logo-upload-input"
                  className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/30 p-6 text-center cursor-pointer hover:bg-indigo-50/60 transition group"
                >
                  <FiUploadCloud className="size-8 text-indigo-500 group-hover:scale-110 transition-transform mb-2" />
                  <p className="text-xs font-bold text-slate-800">
                    Click to browse or drop new logo image here
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Transparent PNG or SVG recommended. Maximum size: 5 MB
                  </p>
                </label>
              </div>

              {/* Selected file preview */}
              {logoPreview && (
                <div className="rounded-2xl border border-indigo-200 bg-white p-4">
                  <p className="text-xs font-bold text-slate-700 mb-2">
                    New Logo Preview (Unsaved):
                  </p>
                  <div className="flex items-center justify-center rounded-xl bg-slate-950 p-4">
                    <img
                      src={logoPreview}
                      alt="Logo preview"
                      className="max-h-14 w-auto object-contain rounded"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-2 font-mono">
                    File: {logoFile?.name} ({(logoFile.size / 1024).toFixed(1)} KB)
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={handleUploadLogo}
                disabled={!logoFile || uploadingLogo}
                className="btn-primary w-full flex items-center justify-center gap-2 !py-2.5 text-sm font-bold shadow-md shadow-indigo-600/20 disabled:opacity-50"
              >
                {uploadingLogo ? (
                  <>
                    <FiRefreshCw className="size-4 animate-spin" />
                    <span>Uploading & Applying Logo…</span>
                  </>
                ) : (
                  <>
                    <FiUploadCloud className="size-4" />
                    <span>Save & Apply New Logo</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* 4. Manager Permissions Breakdown Card */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs">
        <div className="mb-6 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <FiShield className="size-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                Manager Permissions & Security Policy
              </h2>
              <p className="text-xs text-slate-500">
                Full breakdown of granted operational access vs restricted super admin capabilities.
              </p>
            </div>
          </div>
        </div>

        {/* Permissions Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {availablePermissions.map((item) => {
            const isManagerAllowed =
              item.managerAllowed && managerPermissions.includes(item.id);

            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                  isManagerAllowed
                    ? "border-emerald-200 bg-emerald-50/30"
                    : "border-slate-200 bg-slate-50/50"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-xs font-bold text-slate-900">
                      {item.name}
                    </span>
                    {isManagerAllowed ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 shrink-0">
                        <FiCheckCircle className="size-3" />
                        Manager Granted
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold text-slate-700 shrink-0">
                        <FiLock className="size-3 text-slate-500" />
                        Super Admin Only
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-slate-400">{item.category}</span>
                  <span
                    className={
                      isManagerAllowed ? "text-emerald-700" : "text-slate-500"
                    }
                  >
                    {isManagerAllowed ? "Full Manager Access" : "Locked / Protected"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

