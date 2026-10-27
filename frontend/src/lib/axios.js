import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 60000, // 60 seconds to accommodate backend cold starts (Render/free tier)
});

// Auto-retry interceptor for cold starts & transient gateway errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    if (!config || (config.method && config.method.toLowerCase() !== "get")) {
      return Promise.reject(error);
    }

    config.__retryCount = config.__retryCount || 0;
    const MAX_RETRIES = 3;

    // Retry on timeout, network error, or 502/503/504 (cold start gateway boot)
    const isTimeout =
      error.code === "ECONNABORTED" ||
      error.code === "ETIMEDOUT" ||
      error.message?.includes("timeout");
    const isNetworkError = !error.response;
    const isServerWaking =
      error.response && [502, 503, 504].includes(error.response.status);

    if (
      (isTimeout || isNetworkError || isServerWaking) &&
      config.__retryCount < MAX_RETRIES
    ) {
      config.__retryCount += 1;
      const delay = config.__retryCount * 2500; // 2.5s, 5s, 7.5s
      await new Promise((resolve) => setTimeout(resolve, delay));
      return api(config);
    }

    return Promise.reject(error);
  }
);

export default api;
