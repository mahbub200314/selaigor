/** @type {import('next').NextConfig} */
const remotePatterns = [
  {
    protocol: "https",
    hostname: "images.unsplash.com",
  },
  {
    protocol: "https",
    hostname: "media.aarong.com",
  },
  {
    protocol: "https",
    hostname: "i.pinimg.com",
  },
];

const backendUrl =
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(
    /\/api\/?$/,
    "",
  );

try {
  const backend = new URL(backendUrl);
  remotePatterns.push({
    protocol: backend.protocol.slice(0, -1),
    hostname: backend.hostname,
    port: backend.port,
    pathname: "/uploads/**",
  });
} catch (error) {
  throw new Error("NEXT_PUBLIC_BACKEND_URL must be a valid absolute URL.", {
    cause: error,
  });
}

const nextConfig = {
  /* config options here */
  images: {
    remotePatterns,
  },
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    agentUpgrade: "security",
  },
  turbopack: {
    resolveAlias: {
      "@/*": "./src/*",
    },
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
