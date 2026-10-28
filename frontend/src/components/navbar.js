"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import api from "@/lib/axios";
import { getAssetUrl } from "@/lib/assetUrl";
import { getCartCount, getWishlistCount } from "@/lib/storefront";
import {
  FiHeart,
  FiMenu,
  FiSearch,
  FiShoppingBag,
  FiUser,
  FiX,
} from "react-icons/fi";


// Replace this array with data from your menu CRUD/API when it is ready.
export const navigationItems = [
  { label: "Home", href: "/" },
  { label: "Women", href: "/shop?collection=women" },
  { label: "Kids", href: "/shop?collection=kids" },
  { label: "Mom & Kids", href: "/shop?collection=mother-child-matching" },
  { label: "Custom Collection", href: "/custom-collection" },
  { label: "New Arrivals", href: "/shop?collection=new-arrivals" },
  { label: "Best Sellers", href: "/shop?collection=best-sellers" },
  { label: "All Products", href: "/shop" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Size Guide", href: "/size-guide" },
  { label: "Track Order", href: "/orders" },
  { label: "Contact", href: "/contact" },
];

const utilityItems = [
  { label: "Search", icon: FiSearch },
  { label: "Account / Login", href:'/signup', icon: FiUser },
  { label: "Wishlist", href: "/wishlist", icon: FiHeart },
  { label: "Cart", href: "/cart", icon: FiShoppingBag, badge: 0 },
];

const defaultAvatar = "/default-avatar.svg";

function isNavigationItemActive(item, pathname, activeCollection) {
  const destination = new URL(item.href, "http://localhost");
  const matchesPath = pathname === destination.pathname ||
    pathname.startsWith(`${destination.pathname}/`);

  if (!matchesPath) return false;

  const collection = destination.searchParams.get("collection");
  if (collection) return activeCollection === collection;
  if (destination.pathname === "/shop") return !activeCollection;

  return true;
}

function getProfileImage(user) {
  const image = (
    user?.profileImage ||
    user?.profile_image ||
    user?.avatarUrl ||
    user?.avatar_url ||
    user?.avatar ||
    user?.photoUrl ||
    user?.photo_url ||
    user?.picture ||
    user?.image ||
    defaultAvatar
  );
  if (image === defaultAvatar || /^https?:\/\//i.test(image) || image.startsWith("data:")) return image;
  return `${(process.env.NEXT_PUBLIC_API_URL || "").replace(/\/api\/?$/, "")}${image}`;
}

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [showNavigation, setShowNavigation] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState("");
  const [profileImage, setProfileImage] = useState(defaultAvatar);
  const [siteLogo, setSiteLogo] = useState("/selaigor.png");
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchProducts, setSearchProducts] = useState([]);
  const [searchProductsLoaded, setSearchProductsLoaded] = useState(false);
  const [searchRetry, setSearchRetry] = useState(0);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productsError, setProductsError] = useState("");
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [activeCollection, setActiveCollection] = useState(null);
  const router = useRouter();
  const pathname = usePathname();

  const searchSuggestions = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    if (!query) return [];

    const terms = query.split(/\s+/);
    return searchProducts
      .map((product) => {
        const title = String(product.title || product.name || "");
        const category = String(product.category || "");
        const mainCategory = String(product.mainCategory || "");
        const searchable = `${title} ${category} ${mainCategory}`.toLocaleLowerCase();
        const matches = terms.every((term) => searchable.includes(term));
        const titleMatch = title.toLocaleLowerCase().startsWith(query);
        return { ...product, _matches: matches, _titleMatch: titleMatch };
      })
      .filter((product) => product._matches)
      .sort((a, b) => Number(b._titleMatch) - Number(a._titleMatch))
      .slice(0, 6);
  }, [searchProducts, searchQuery]);

  useEffect(() => {
    if (!isSearchOpen || searchProductsLoaded) return;

    setProductsLoading(true);
    setProductsError("");
    api.get("/products")
      .then((response) => {
        const products = response.data?.data;
        if (!Array.isArray(products)) {
          throw new Error("Unexpected products response");
        }
        setSearchProducts(products);
        setSearchProductsLoaded(true);
      })
      .catch((error) => {
        console.error("Unable to load products for search suggestions:", error);
        setProductsError("Product suggestions could not be loaded.");
      })
      .finally(() => {
        setProductsLoading(false);
      });
  }, [isSearchOpen, searchProductsLoaded, searchRetry]);

  useEffect(() => {
    const syncActiveCollection = () => {
      setActiveCollection(new URLSearchParams(window.location.search).get("collection"));
    };

    syncActiveCollection();
    window.addEventListener("popstate", syncActiveCollection);
    return () => window.removeEventListener("popstate", syncActiveCollection);
  }, [pathname]);

  useEffect(() => {
    const syncStorefrontCounts = () => {
      setCartCount(getCartCount());
      setWishlistCount(getWishlistCount());
    };
    const syncAuthState = () => {
      const token = sessionStorage.getItem("authToken");
      setIsAuthenticated(Boolean(token));

      if (!token) {
        setUserRole("");
        setProfileImage(defaultAvatar);
        return;
      }

      const storedUser = sessionStorage.getItem("authUser");
      if (!storedUser) {
        setUserRole("");
        setProfileImage(defaultAvatar);
        return;
      }

      try {
        const user = JSON.parse(storedUser);
        setUserRole(user.role || "");
        setProfileImage(getProfileImage(user));
      } catch (error) {
        console.error("Unable to read the saved user profile:", error);
        setUserRole("");
        setProfileImage(defaultAvatar);
      }
    };

    // Fetch live site logo
    api.get("/settings").then((res) => {
      const logo = res.data?.data?.logoUrl;
      if (logo) {
        const backendUrl = (process.env.NEXT_PUBLIC_BACKEND_URL || (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/api\/?$/, ""));
        const fullLogo = /^https?:\/\//i.test(logo) ? logo : `${backendUrl}${logo.startsWith("/") ? "" : "/"}${logo}`;
        setSiteLogo(fullLogo);
      }
    }).catch(() => {});

    syncAuthState();
    syncStorefrontCounts();
    window.addEventListener("auth:changed", syncAuthState);
    window.addEventListener("auth:changed", syncStorefrontCounts);
    window.addEventListener("auth:logged-out", syncAuthState);
    window.addEventListener("auth:logged-out", syncStorefrontCounts);
    window.addEventListener("storage", syncAuthState);
    window.addEventListener("storefront:changed", syncStorefrontCounts);
    window.addEventListener("storage", syncStorefrontCounts);

    return () => {
      window.removeEventListener("auth:changed", syncAuthState);
      window.removeEventListener("auth:changed", syncStorefrontCounts);
      window.removeEventListener("auth:logged-out", syncAuthState);
      window.removeEventListener("auth:logged-out", syncStorefrontCounts);
      window.removeEventListener("storage", syncAuthState);
      window.removeEventListener("storefront:changed", syncStorefrontCounts);
      window.removeEventListener("storage", syncStorefrontCounts);
    };
  }, []);

  function submitSearch(event) {
    event.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;
    setIsSearchOpen(false);
    setIsMenuOpen(false);
    setActiveCollection(null);
    router.push(`/shop?q=${encodeURIComponent(query)}`);
  }

  function openProductSuggestion(product) {
    if (!product.slug) return;
    setIsSearchOpen(false);
    setSearchQuery("");
    setActiveSuggestion(-1);
    router.push(`/products/${encodeURIComponent(product.slug)}`);
  }

  function handleSearchKeyDown(event) {
    if (event.key === "ArrowDown" && searchSuggestions.length) {
      event.preventDefault();
      setActiveSuggestion((index) => (index + 1) % searchSuggestions.length);
    } else if (event.key === "ArrowUp" && searchSuggestions.length) {
      event.preventDefault();
      setActiveSuggestion((index) => (
        index <= 0 ? searchSuggestions.length - 1 : index - 1
      ));
    } else if (
      event.key === "Enter" &&
      activeSuggestion >= 0 &&
      searchSuggestions[activeSuggestion]
    ) {
      event.preventDefault();
      openProductSuggestion(searchSuggestions[activeSuggestion]);
    } else if (event.key === "Escape") {
      setActiveSuggestion(-1);
    }
  }

  useEffect(() => {
    // Smooth Main Navigation scroll controller with cooldown lock against scroll-anchoring jitter
    let lastScrollY = window.scrollY;
    let accumulatedDelta = 0;
    let transitionLockUntil = 0;
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;

      window.requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        const delta = currentScrollY - lastScrollY;
        const now = Date.now();

        setIsScrolled(currentScrollY > 20);

        // Near top of page: always keep main navigation open and clear lock
        if (currentScrollY <= 60) {
          setShowNavigation(true);
          accumulatedDelta = 0;
          transitionLockUntil = 0;
          lastScrollY = currentScrollY;
          ticking = false;
          return;
        }

        // Never hide while search overlay or mobile menu is active
        if (isSearchOpen || isMenuOpen) {
          setShowNavigation(true);
          accumulatedDelta = 0;
          transitionLockUntil = 0;
          lastScrollY = currentScrollY;
          ticking = false;
          return;
        }

        // Critical: While expanding/collapsing (350ms cooldown), ignore browser scroll anchoring and reflow deltas
        if (now < transitionLockUntil) {
          lastScrollY = currentScrollY;
          accumulatedDelta = 0;
          ticking = false;
          return;
        }

        // Directional hysteresis to eliminate jitter
        if (delta > 0) {
          if (accumulatedDelta < 0) accumulatedDelta = 0;
          accumulatedDelta += delta;

          // Deliberate 35px downward scroll to collapse main navigation
          if (accumulatedDelta > 35) {
            setShowNavigation(false);
            transitionLockUntil = now + 350;
            accumulatedDelta = 0;
          }
        } else if (delta < 0) {
          if (accumulatedDelta > 0) accumulatedDelta = 0;
          accumulatedDelta += delta;

          // Deliberate 25px upward scroll to expand main navigation
          if (accumulatedDelta < -25) {
            setShowNavigation(true);
            transitionLockUntil = now + 350;
            accumulatedDelta = 0;
          }
        }

        lastScrollY = currentScrollY;
        ticking = false;
      });

      ticking = true;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isMenuOpen, isSearchOpen]);

  return (
    <>
    <header className={`sticky top-0 z-50 border-b border-plum/10 bg-cream/95 text-plum backdrop-blur-md transition-shadow duration-300 [overflow-anchor:none] ${
        isScrolled ? "shadow-[0_8px_30px_rgb(74_24_48_/_0.08)]" : "shadow-xs"
      }`}>
      <div className="mx-auto flex h-[4.75rem] max-w-[93.5rem] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-6">
        <button
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="grid size-9 shrink-0 place-items-center rounded-full border border-plum/15 text-plum transition hover:border-rose-gold hover:bg-beige sm:size-10 lg:hidden"
          onClick={() => setIsMenuOpen((open) => !open)}
          type="button"
        >
          {isMenuOpen ? <FiX size={21} /> : <FiMenu size={21} />}
        </button>

        <a className="group shrink-0" href="/" aria-label="Selaigor home">
          <img
            src={siteLogo}
            alt="SELAIGOR"
            className="h-[60px] w-auto max-w-[170px] object-contain transition-transform group-hover:scale-105"
            onError={(e) => {
              e.currentTarget.src = "/selaigor.png";
            }}
          />
        </a>

        <nav aria-label="Account links" className="flex shrink-0 items-center gap-0.5 sm:gap-2">
          {utilityItems.map(({ label, href, icon: Icon }) => {
            const badge = label === "Cart"
              ? cartCount
              : label === "Wishlist"
                ? wishlistCount
                : 0;
            return label === "Search" ? (
              <button
                aria-expanded={isSearchOpen}
                aria-label={isSearchOpen ? "Close search" : "Open search"}
                className="group relative grid size-9 place-items-center rounded-full text-plum transition hover:bg-beige hover:text-burgundy sm:size-10 sm:w-auto sm:grid-flow-col sm:gap-2 sm:px-3"
                key={label}
                onClick={() => setIsSearchOpen((open) => !open)}
                type="button"
              >
                {isSearchOpen ? <FiX size={19} /> : <Icon size={19} strokeWidth={1.7} />}
                <span className="hidden text-xs font-semibold whitespace-nowrap xl:block">
                  {label}
                </span>
              </button>
            ) : (
              <a
                aria-label={label}
                className="group relative grid size-9 place-items-center rounded-full text-plum transition hover:bg-beige hover:text-burgundy sm:size-10 sm:w-auto sm:grid-flow-col sm:gap-2 sm:px-3"
                href={
                  label === "Account / Login"
                    ? isAuthenticated
                      ? "/profile"
                      : "/signup"
                    : href
                }
                key={label}
              >
                {label === "Account / Login" && isAuthenticated ? (
                  <img
                    src={profileImage}
                    alt=""
                    className="size-7 rounded-full border border-plum/15 object-cover sm:size-8"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = defaultAvatar;
                    }}
                  />
                ) : (
                  <Icon size={19} strokeWidth={1.7} />
                )}
                <span className="hidden text-xs font-semibold whitespace-nowrap xl:block">
                  {label}
                </span>
                {typeof badge === "number" && badge > 0 && (
                  <span className="absolute right-0 top-0 grid size-4 place-items-center rounded-full bg-rose-gold text-[0.6rem] font-bold text-plum">
                    {badge}
                  </span>
                )}
              </a>
            );
          })}
        </nav>
      </div>

      {isSearchOpen && (
        <div
          className="absolute inset-x-0 top-full z-50 border-t border-plum/10 bg-cream px-4 py-4 shadow-lg sm:px-6"
          role="search"
        >
          <div className="mx-auto max-w-2xl">
            <form className="flex gap-2" onSubmit={submitSearch}>
              <input
                aria-activedescendant={activeSuggestion >= 0 ? `search-suggestion-${activeSuggestion}` : undefined}
                aria-autocomplete="list"
                aria-controls="navbar-search-suggestions"
                aria-expanded={Boolean(searchQuery.trim())}
                aria-label="Search products"
                autoComplete="off"
                autoFocus
                className="min-w-0 flex-1 rounded-full border border-plum/20 bg-white px-4 py-3 text-sm text-plum outline-none transition placeholder:text-plum/50 focus:border-rose-gold focus:ring-2 focus:ring-rose-gold/20"
                name="q"
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setActiveSuggestion(-1);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search products..."
                role="combobox"
                type="search"
                value={searchQuery}
              />
              <button
                className="rounded-full bg-burgundy px-5 py-3 text-sm font-bold text-cream transition hover:bg-plum disabled:cursor-not-allowed disabled:opacity-50"
                disabled={!searchQuery.trim()}
                type="submit"
              >
                Search
              </button>
            </form>
            {searchQuery.trim() && (
              <div
                className="mt-2 overflow-hidden rounded-xl border border-plum/10 bg-white shadow-lg"
                id="navbar-search-suggestions"
                role="listbox"
              >
                {productsLoading ? (
                  <p className="px-4 py-3 text-sm text-plum/60">Loading product suggestions…</p>
                ) : productsError ? (
                  <div className="flex items-center justify-between gap-3 px-4 py-3 text-sm text-burgundy" role="alert">
                    <span>{productsError}</span>
                    <button className="shrink-0 font-bold underline" onClick={() => setSearchRetry((retry) => retry + 1)} type="button">Retry</button>
                  </div>
                ) : searchSuggestions.length ? (
                  searchSuggestions.map((product, index) => (
                    <button
                      aria-selected={activeSuggestion === index}
                      className={`flex w-full items-center gap-3 border-b border-plum/5 px-3 py-2 text-left last:border-0 hover:bg-beige ${activeSuggestion === index ? "bg-beige" : ""}`}
                      id={`search-suggestion-${index}`}
                      key={product.id ?? product.slug}
                      onClick={() => openProductSuggestion(product)}
                      onMouseEnter={() => setActiveSuggestion(index)}
                      role="option"
                      type="button"
                    >
                      <span className="relative size-12 shrink-0 overflow-hidden bg-beige">
                        {(product.images?.[0] || product.image) && (
                          <Image
                            alt=""
                            className="object-cover"
                            fill
                            sizes="48px"
                            src={getAssetUrl(product.images?.[0] || product.image)}
                            unoptimized
                          />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-plum">
                          {product.title || product.name}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-plum/55">
                          {[product.category, product.mainCategory].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                      <span className="shrink-0 text-sm font-bold text-burgundy">
                        ৳{Number(product.discount_price || product.price || 0).toLocaleString("en-BD")}
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="px-4 py-3 text-sm text-plum/60">No matching products. Press Enter to search all products.</p>
                )}
              </div>
            )}
            <p className="mt-2 text-xs text-plum/55">
              Type to see matching products. Press Enter to view all results.
            </p>
          </div>
        </div>
      )}

      <div
        className={`hidden border-t border-plum/10 transition-[grid-template-rows,opacity] duration-300 ease-in-out lg:grid [overflow-anchor:none] ${
          showNavigation
            ? "grid-rows-[1fr] opacity-100 pointer-events-auto"
            : "grid-rows-[0fr] opacity-0 pointer-events-none"
        }`}
      >
        <div className="overflow-hidden">
          <nav
            aria-label="Main navigation"
          className="mx-auto flex min-h-14 max-w-[92rem] flex-wrap items-center justify-center gap-x-4 gap-y-1 px-3 py-3 xl:gap-x-6 xl:px-6"
        >
          {[...navigationItems, ...(userRole === "admin" || userRole === "manager" ? [
            { label: "Review Orders", href: "/profile/adminProfile" },
            { label: "Edit How It Works", href: "/profile/adminProfile/how-it-works" },
            { label: "Edit Size Guide", href: "/profile/adminProfile/size-guide" },
          ] : [])].map((item) => (
            <a
              aria-current={isNavigationItemActive(item, pathname, activeCollection) ? "page" : undefined}
              className={`relative whitespace-nowrap rounded-md px-2 py-1 text-xs font-bold tracking-wide transition after:absolute after:inset-x-2 after:-bottom-1 after:h-0.5 after:origin-left after:bg-rose-gold after:transition-transform ${
                isNavigationItemActive(item, pathname, activeCollection)
                  ? "bg-rose-gold/15 text-burgundy after:scale-x-100"
                  : "text-plum/80 hover:bg-beige hover:text-burgundy after:scale-x-0 hover:after:scale-x-100"
              }`}
              href={item.href}
              key={item.label}
            >
              {item.label}
            </a>
          ))}
        </nav>
        </div>
      </div>
    </header>

      <div
        aria-hidden={!isMenuOpen}
        className={`fixed inset-0 z-50 transition-opacity duration-300 lg:hidden ${
          isMenuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
        inert={!isMenuOpen}
      >
        <button
          aria-label="Close navigation menu"
          className={`absolute inset-0 bg-plum/35 transition-opacity ${
            isMenuOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setIsMenuOpen(false)}
          type="button"
        />
        <aside
          aria-label="Mobile navigation"
          className={`relative flex h-dvh w-[min(22rem,88vw)] flex-col overflow-hidden bg-cream p-6 shadow-2xl transition-transform duration-300 ${
            isMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-plum/10 pb-5">
            <span className="font-serif text-xl font-semibold tracking-[0.13em]">SELAIGOR</span>
            <button
              aria-label="Close navigation menu"
              className="grid size-10 place-items-center rounded-full bg-beige text-plum"
              onClick={() => setIsMenuOpen(false)}
              type="button"
            >
              <FiX size={21} />
            </button>
          </div>
          <nav aria-label="Mobile main navigation" className="mt-5 flex min-h-0 flex-1 flex-col overflow-y-auto">
            {[...navigationItems, ...(userRole === "admin" || userRole === "manager" ? [
              { label: "Review Orders", href: "/profile/adminProfile" },
              { label: "Edit How It Works", href: "/profile/adminProfile/how-it-works" },
              { label: "Edit Size Guide", href: "/profile/adminProfile/size-guide" },
            ] : [])].map((item) => (
              <a
                aria-current={isNavigationItemActive(item, pathname, activeCollection) ? "page" : undefined}
                className={`border-b border-plum/10 py-3 pl-3 text-sm font-semibold transition ${
                  isNavigationItemActive(item, pathname, activeCollection)
                    ? "border-l-2 border-l-burgundy bg-rose-gold/15 text-burgundy"
                    : "text-plum hover:pl-4 hover:text-burgundy"
                }`}
                href={item.href}
                key={item.label}
                onClick={() => setIsMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-5 grid grid-cols-2 gap-2 border-t border-plum/10 pt-5">
            {utilityItems.map(({ label, href, icon: Icon }) =>
              label === "Search" ? (
                <button
                  className="flex items-center gap-2 rounded-lg bg-beige px-3 py-2.5 text-left text-xs font-bold text-plum"
                  key={label}
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsSearchOpen(true);
                  }}
                  type="button"
                >
                  <Icon size={16} />
                  {label}
                </button>
              ) : (
                <a
                  className="flex items-center gap-2 rounded-lg bg-beige px-3 py-2.5 text-xs font-bold text-plum"
                  href={
                    label === "Account / Login"
                      ? isAuthenticated
                        ? "/profile"
                        : "/signup"
                      : href
                  }
                  key={label}
                >
                  <Icon size={16} />
                  {label.split(" /")[0]}
                </a>
              ),
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
