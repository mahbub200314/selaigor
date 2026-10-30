"use client";

import { useMemo, useState } from "react";
import { FiFilter, FiSearch, FiSliders } from "react-icons/fi";
import ProductCard from "@/components/prductCard";

const collectionDetails = {
  "new-arrivals": {
    eyebrow: "JUST ARRIVED",
    title: "New Arrivals",
    description: "Explore the newest pieces added to our collection.",
  },
  "flash-sale": {
    eyebrow: "LIMITED-TIME OFFERS",
    title: "Flash Sale",
    description: "Shop special prices on selected pieces while the offer lasts.",
  },
  women: {
    eyebrow: "CURATED FOR HER",
    title: "Women's Collection",
    description: "Find pieces designed for every beautiful moment.",
  },
  kids: {
    eyebrow: "MADE FOR LITTLE ONES",
    title: "Kids' Collection",
    description: "Discover comfortable styles for every little adventure.",
  },
  "top-women": {
    eyebrow: "CUSTOMER FAVOURITES",
    title: "Top Women's Collection",
    description: "The most purchased pieces from our women's collection.",
  },
  "top-kids": {
    eyebrow: "LITTLE CUSTOMER FAVOURITES",
    title: "Top Kids' Collection",
    description: "The most purchased pieces from our kids' collection.",
  },
  "mother-child-matching": {
    eyebrow: "MATCHING MOMENTS",
    title: "Mother & Child Matching",
    description: "Coordinated looks for mothers and their daughters or sons.",
  },
  "best-sellers": {
    eyebrow: "MOST LOVED",
    title: "Best Sellers",
    description: "Discover the styles our customers keep coming back for.",
  },
  all: {
    eyebrow: "SELAIGOR COLLECTION",
    title: "All Products",
    description: "Explore every piece from our latest collection.",
  },
};

export default function CatalogProducts({ products, collection = "all", initialSearch = "" }) {
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState("all");
  const [priceOrder, setPriceOrder] = useState("none");
  const [sort, setSort] = useState(
    collection === "best-sellers" ||
      collection === "top-women" ||
      collection === "top-kids"
      ? "best-selling"
      : "date-new",
  );
  const details = initialSearch.trim()
    ? {
        eyebrow: "SEARCH RESULTS",
        title: `Results for “${initialSearch.trim()}”`,
        description: "Products matching your search.",
      }
    : collectionDetails[collection] ?? collectionDetails.all;
  const categories = [...new Set(products.map((product) => product.category).filter(Boolean))];
  const hasActiveFilters = Boolean(search.trim()) || category !== "all" || priceOrder !== "none" || sort !== "date-new";

  const resetFilters = () => {
    setSearch("");
    setCategory("all");
    setPriceOrder("none");
    setSort(
      collection === "best-sellers" ||
        collection === "top-women" ||
        collection === "top-kids"
        ? "best-selling"
        : "date-new",
    );
  };

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (collection === "women") {
      result = result.filter(
        (product) =>
          product.mainCategory === "women" && !product.isMotherChildMatching,
      );
    }

    if (collection === "kids") {
      result = result.filter((product) => product.mainCategory === "kids");
    }

    if (category !== "all") result = result.filter((product) => product.category === category);
    if (search.trim()) {
      const term = search.trim().toLowerCase();
      result = result.filter((product) => `${product.title} ${product.category} ${product.mainCategory}`.toLowerCase().includes(term));
    }
    return result.sort((a, b) => {
      if (priceOrder === "low-high") return Number(a.price) - Number(b.price);
      if (priceOrder === "high-low") return Number(b.price) - Number(a.price);
      if (sort === "best-selling") return Number(b.salesCount ?? b.sold ?? 0) - Number(a.salesCount ?? a.sold ?? 0);
      if (sort === "alphabetical-az") return a.title.localeCompare(b.title);
      if (sort === "alphabetical-za") return b.title.localeCompare(a.title);
      if (sort === "date-old") return new Date(a.createdAt ?? 0) - new Date(b.createdAt ?? 0);
      return new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0);
    });
  }, [products, collection, category, priceOrder, search, sort]);

  return (
    <section className="min-h-screen bg-cream px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <div className="mx-auto max-w-[92rem]">
        <div className="border-b border-plum/15 pb-8 sm:flex sm:items-end sm:justify-between sm:gap-8">
          <div>
            <p className="text-xs font-bold tracking-[0.24em] text-rose-gold uppercase">{details.eyebrow}</p>
            <h1 className="mt-3 font-serif text-4xl font-semibold text-plum sm:text-5xl">{details.title}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-plum/70 sm:text-base">{details.description}</p>
          </div>
          <p className="mt-5 text-sm font-semibold text-burgundy sm:mt-0">{filteredProducts.length} products</p>
        </div>

        <div className="mt-6 lg:grid lg:grid-cols-[20%_1fr] lg:gap-8">
          <aside className="mb-6 flex flex-col gap-3 border border-plum/10 bg-beige/50 p-3 lg:sticky lg:top-[8.25rem] lg:mb-0 lg:h-[calc(100dvh-8.25rem)] lg:overflow-y-auto lg:p-5">
            <div className="mb-1 flex items-center gap-2 border-b border-plum/15 pb-3">
              <span className="flex items-center gap-2 text-sm font-bold tracking-wide text-plum uppercase">
                <FiSliders aria-hidden="true" />
                Filter & sort
              </span>
            </div>
          <label className="flex items-center gap-2 border border-plum/15 bg-cream px-3 text-plum">
            <FiSearch aria-hidden="true" />
            <input className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none placeholder:text-plum/45" onChange={(event) => setSearch(event.target.value)} placeholder="Search products" value={search} />
          </label>
          <label className="flex items-center gap-2 border border-plum/15 bg-cream px-3 text-sm text-plum">
            <FiFilter aria-hidden="true" />
            <select className="min-w-0 flex-1 bg-transparent py-3 outline-none" onChange={(event) => setCategory(event.target.value)} value={category}>
              <option value="all">All categories</option>
              {categories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="text-xs font-bold tracking-wide text-plum uppercase">
            Price
            <select className="mt-2 w-full border border-plum/15 bg-cream px-3 py-3 text-sm font-normal normal-case text-plum outline-none" onChange={(event) => setPriceOrder(event.target.value)} value={priceOrder}>
              <option value="none">Default price</option>
              <option value="high-low">High to low</option>
              <option value="low-high">Low to high</option>
            </select>
          </label>
          <label className="flex items-center gap-2 border border-plum/15 bg-cream px-3 text-sm text-plum">
            <FiSliders aria-hidden="true" />
            <select className="min-w-0 flex-1 bg-transparent py-3 outline-none" onChange={(event) => setSort(event.target.value)} value={sort}>
              <option value="best-selling">Best selling</option>
              <option value="alphabetical-az">Alphabetically, A–Z</option>
              <option value="alphabetical-za">Alphabetically, Z–A</option>
              <option value="date-old">Date, old to new</option>
              <option value="date-new">Date, new to old</option>
            </select>
          </label>
          <button
            className="border px-3 py-3 text-xs font-bold tracking-[0.14em] uppercase transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum disabled:cursor-not-allowed disabled:border-plum/15 disabled:bg-cream/50 disabled:text-plum/35 enabled:border-rose-gold enabled:bg-rose-gold enabled:text-plum enabled:hover:bg-burgundy enabled:hover:text-cream"
            disabled={!hasActiveFilters}
            onClick={resetFilters}
            type="button"
          >
            Reset all filters
          </button>
          </aside>

          <div>

        {filteredProducts.length ? (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {filteredProducts.map((product) => <ProductCard imageHeight="clamp(300px, 31vw, 430px)" key={product.slug} product={product} />)}
          </div>
        ) : (
          <div className="border border-dashed border-plum/25 py-20 text-center text-sm font-semibold uppercase tracking-wide text-plum/70">
            {collection === "top-women" || collection === "top-kids"
              ? "Top products are not available now."
              : "No products match these filters."}
          </div>
        )}
          </div>
        </div>
      </div>
    </section>
  );
}
