"use client";

import { useEffect, useState } from "react";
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
  { label: "Women", href: "/women" },
  { label: "Kids", href: "/kids" },
  { label: "Mom & Mini", href: "/mom-and-mini" },
  { label: "Custom Collection", href: "/custom-collection" },
  { label: "New Arrivals", href: "/new-arrivals" },
  { label: "Best Sellers", href: "/best-sellers" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Size Guide", href: "/size-guide" },
  { label: "Track Order", href: "/track-order" },
  { label: "Contact", href: "/contact" },
];

const utilityItems = [
  { label: "Search", icon: FiSearch },
  { label: "Account / Login", href: "/account", icon: FiUser },
  { label: "Wishlist", href: "/wishlist", icon: FiHeart },
  { label: "Cart", href: "/cart", icon: FiShoppingBag, badge: 0 },
];

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [showNavigation, setShowNavigation] = useState(true);

  useEffect(() => {
    let previousScrollY = window.scrollY;
    let scrollStopTimer;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY < 12 || currentScrollY < previousScrollY) {
        setShowNavigation(true);
      } else if (currentScrollY > previousScrollY + 5) {
        setShowNavigation(false);
      }

      window.clearTimeout(scrollStopTimer);
      scrollStopTimer = window.setTimeout(() => setShowNavigation(true), 180);
      previousScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.clearTimeout(scrollStopTimer);
    };
  }, []);

  return (
    <>
    <header className="sticky top-0 z-50 border-b border-plum/10 bg-cream/95 text-plum shadow-[0_8px_30px_rgb(74_24_48_/_0.06)] backdrop-blur-md">
      <div className="mx-auto flex h-[4.75rem] max-w-[92rem] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-10">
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
          <span className="block font-serif text-xl font-semibold tracking-[0.12em] sm:text-3xl sm:tracking-[0.16em]">
            SELAIGOR
          </span>
          <span className="block pt-0.5 text-center text-[0.55rem] font-bold tracking-[0.36em] text-rose-gold uppercase">
            Made with love
          </span>
        </a>

        <nav aria-label="Account links" className="flex shrink-0 items-center gap-0.5 sm:gap-2">
          {utilityItems.map(({ label, href, icon: Icon, badge }) =>
            label === "Search" ? (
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
                href={href}
                key={label}
              >
                <Icon size={19} strokeWidth={1.7} />
                <span className="hidden text-xs font-semibold whitespace-nowrap xl:block">
                  {label}
                </span>
                {typeof badge === "number" && badge > 0 && (
                  <span className="absolute right-0 top-0 grid size-4 place-items-center rounded-full bg-rose-gold text-[0.6rem] font-bold text-plum">
                    {badge}
                  </span>
                )}
              </a>
            ),
          )}
        </nav>
      </div>

      {isSearchOpen && (
        <div
          className="absolute inset-x-0 top-full z-50 border-t border-plum/10 bg-cream px-4 py-4 shadow-lg sm:px-6"
          role="search"
        >
          <div className="mx-auto max-w-2xl">
            <input
              aria-label="Search products"
              autoFocus
              className="min-w-0 flex-1 rounded-full border border-plum/20 bg-white px-4 py-3 text-sm text-plum outline-none transition placeholder:text-plum/50 focus:border-rose-gold focus:ring-2 focus:ring-rose-gold/20"
              name="q"
              placeholder="Search products..."
              type="search"
            />
          </div>
        </div>
      )}

      <div
        className={`hidden overflow-hidden border-t border-plum/10 transition-all duration-300 lg:block ${
          showNavigation ? "max-h-24 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <nav
          aria-label="Main navigation"
          className="mx-auto flex min-h-14 max-w-[92rem] flex-wrap items-center justify-center gap-x-4 gap-y-1 px-3 py-3 xl:gap-x-6 xl:px-6"
        >
          {navigationItems.map((item) => (
            <a
              className="relative whitespace-nowrap py-1 text-xs font-bold tracking-wide text-plum/80 transition hover:text-burgundy after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-rose-gold after:transition-transform hover:after:scale-x-100"
              href={item.href}
              key={item.label}
            >
              {item.label}
            </a>
          ))}
        </nav>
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
            {navigationItems.map((item) => (
              <a
                className="border-b border-plum/10 py-3 text-sm font-semibold text-plum transition hover:pl-2 hover:text-burgundy"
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
                  href={href}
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
