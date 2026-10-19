export function getPostAuthDestination(fallback = "/profile") {
  if (typeof window === "undefined") return fallback;
  const destination = new URLSearchParams(window.location.search).get("next");
  if (
    destination &&
    destination.startsWith("/") &&
    !destination.startsWith("//")
  ) {
    return destination;
  }
  return fallback;
}
