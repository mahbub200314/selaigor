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
  if (!path?.startsWith("/")) return path;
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