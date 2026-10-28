const backendUrl =
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(
    /\/api\/?$/,
    "",
  );

export function getAssetUrl(path) {
  if (!path || /^https?:\/\//i.test(path) || path.startsWith("data:")) {
    return path;
  }

  return new URL(path.replace(/^\/+/, ""), `${backendUrl.replace(/\/+$/, "")}/`).toString();
}
