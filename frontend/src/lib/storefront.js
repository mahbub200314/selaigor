function getCurrentUserKey() {
  if (typeof window === "undefined" || !window.sessionStorage.getItem("authToken")) {
    return null;
  }

  try {
    const user = JSON.parse(window.sessionStorage.getItem("authUser") || "{}");
    const identity = user.id ?? user.email;
    return identity ? String(identity).trim().toLowerCase() : null;
  } catch (error) {
    console.error("Unable to identify the signed-in user:", error);
    return null;
  }
}

function getStorageKey(kind) {
  const userKey = getCurrentUserKey();
  return userKey ? `selaigor:user:${encodeURIComponent(userKey)}:${kind}` : null;
}

function readItems(key) {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch (error) {
    console.error(`Unable to read ${key}:`, error);
    return [];
  }
}

function saveItems(key, items) {
  if (!key) return false;
  window.localStorage.setItem(key, JSON.stringify(items));
  window.dispatchEvent(new Event("storefront:changed"));
  return true;
}

export function getCartItems() {
  const key = getStorageKey("cart");
  return key ? readItems(key) : [];
}

export function saveCartItems(items) {
  const key = getStorageKey("cart");
  if (key) saveItems(key, items);
}

export function addCartItem(item) {
  if (!getCurrentUserKey()) return false;
  const items = getCartItems();
  const existing = items.find((entry) => entry.key === item.key);
  if (existing) {
    existing.quantity += item.quantity;
  } else {
    items.push(item);
  }
  saveCartItems(items);
  return true;
}

export function getWishlistItems() {
  const key = getStorageKey("wishlist");
  if (!key) return [];
  const seen = new Set();
  return readItems(key).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const identity = getWishlistIdentity(item);
    if (!identity || seen.has(identity)) return [];
    seen.add(identity);
    return [{
      ...item,
      id: Number.isInteger(Number(item.id)) && Number(item.id) > 0
        ? Number(item.id)
        : null,
      key: identity,
    }];
  });
}

export function saveWishlistItems(items) {
  const key = getStorageKey("wishlist");
  if (key) saveItems(key, items);
}

export function toggleWishlistItem(product) {
  if (!getCurrentUserKey()) return false;
  const items = getWishlistItems();
  const identity = getWishlistIdentity(product);
  if (!identity) {
    console.error("Cannot update wishlist: product is missing an id and slug.");
    return false;
  }
  const exists = items.some((item) => item.key === identity);
  const updated = exists
    ? items.filter((item) => item.key !== identity)
    : [
        ...items,
        {
          id: getProductId(product),
          key: identity,
          slug: product.slug,
          title: product.title || product.name,
          image: product.image || product.images?.[0] || null,
          price: product.price,
          discount_price: product.discount_price ?? product.discountPrice ?? null,
        },
      ];
  saveWishlistItems(updated);
  return !exists;
}

function getProductId(product) {
  const id = Number(product?.id ?? product?.product_id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function getWishlistIdentity(product) {
  const id = getProductId(product);
  if (id !== null) return `id:${id}`;
  const slug = typeof product?.slug === "string" ? product.slug.trim() : "";
  return slug ? `slug:${slug}` : null;
}

export function getCartCount() {
  return getCartItems().reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );
}

export function getWishlistCount() {
  return getWishlistItems().length;
}

export function isStorefrontUserAuthenticated() {
  return Boolean(getCurrentUserKey());
}
