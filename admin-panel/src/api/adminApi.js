const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

/**
 * Generic authenticated fetch wrapper
 */
export async function request(token, path, options = {}) {
  const headers = new Headers(options.headers);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

/**
 * Converts a relative media path into a fully qualified URL
 */
export function getApiAssetUrl(path) {
  if (!path) return "/selaigor1.png";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (!path.startsWith("/")) return `/${path}`;
  return `${API_URL.replace(/\/api$/, "")}${path}`;
}

/**
 * Uploads an array of product image files
 */
export async function uploadProductImages(token, files) {
  const body = new FormData();
  files.forEach((file) => body.append("images", file));

  const result = await request(token, "/products/images", {
    method: "POST",
    body,
  });

  return result.data.images;
}

/**
 * Creates a new category / sub-category linked to a main category
 */
export async function createCategory(token, { name, mainCategory, slug }) {
  const result = await request(token, "/categories", {
    method: "POST",
    body: JSON.stringify({ name, mainCategory, slug }),
  });
  return result.data;
}

/**
 * Deletes a sub-category by ID
 */
export async function deleteCategory(token, categoryId, force = false) {
  const query = force ? "?force=true" : "";
  const result = await request(token, `/categories/${categoryId}${query}`, {
    method: "DELETE",
  });
  return result;
}

/**
 * Deletes an entire main category and its sub-categories
 */
export async function deleteMainCategory(token, mainCategory, force = false) {
  const query = force ? "?force=true" : "";
  const result = await request(
    token,
    `/categories/main/${encodeURIComponent(mainCategory)}${query}`,
    {
      method: "DELETE",
    }
  );
  return result;
}

/**
 * Loads Admin Profile, Manager list, Permissions, and Site Settings
 */
export async function getAdminProfile(token) {
  const result = await request(token, "/admin/profile");
  return result.data;
}

/**
 * Updates manager email and sets a new password
 */
export async function updateManagerCredentials(token, { managerId, email, password, name, phone }) {
  const result = await request(token, "/admin/manager-credentials", {
    method: "PATCH",
    body: JSON.stringify({ managerId, email, password, name, phone }),
  });
  return result;
}

/**
 * Updates manager active permission modules
 */
export async function updateManagerPermissions(token, permissions) {
  const result = await request(token, "/admin/manager-permissions", {
    method: "PATCH",
    body: JSON.stringify({ permissions }),
  });
  return result;
}

/**
 * Uploads and sets a new website brand logo
 */
export async function uploadWebsiteLogo(token, file) {
  const body = new FormData();
  body.append("logo", file);

  const result = await request(token, "/admin/logo", {
    method: "POST",
    body,
  });
  return result.data;
}

/**
 * Fetches public site settings
 */
export async function getSiteSettings() {
  const response = await fetch(`${API_URL}/settings`);
  const data = await response.json().catch(() => ({}));
  return data.data || {};
}

/**
 * Authenticates an admin or manager user
 */
export async function login(identifier, password) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier, password }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.success || !data.token) {
    throw new Error(data.message || "Login failed.");
  }

  if (!["admin", "manager"].includes(data.user?.role)) {
    throw new Error("Only Admin or Manager accounts can access this panel.");
  }

  return data;
}
