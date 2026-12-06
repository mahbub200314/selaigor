"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import api from "@/lib/axios";
import { getAssetUrl } from "@/lib/assetUrl";
import { useInViewOnce } from "@/lib/useInViewOnce";
import Heading from "@/components/heading";
import CategorySlider from "@/components/CategorySlider";
import NewArrivalsProducts from "@/components/NewArrivalsProducts";
import ProductCollectionSection from "@/components/ProductCollectionSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import HomeSectionError from "@/components/HomeSectionError";
import CategorySkeleton from "@/components/loading/CategorySkeleton";
import ProductGridSkeleton from "@/components/loading/ProductGridSkeleton";
import WomenCollection from "@/app/home/collectionBanner/womenCollection/page";
import KidsCollection from "@/app/home/collectionBanner/kidsCollection/page";

const PRODUCTS_CACHE_TTL_MS = 60_000;
let cachedProductsPromise = null;
let cachedProductsAt = 0;

/**
 * Fetches `/products` once across home sections (`WomenProducts` & `KidsProducts`)
 * only after at least one of those sections enters the viewport.
 */
function fetchAllProducts(forceRefresh = false) {
  const isFresh =
    cachedProductsPromise &&
    Date.now() - cachedProductsAt < PRODUCTS_CACHE_TTL_MS;

  if (forceRefresh || !isFresh) {
    cachedProductsAt = Date.now();
    cachedProductsPromise = api
      .get("/products")
      .then((response) => {
        const items = response.data?.data;
        if (!Array.isArray(items)) {
          throw new Error("Unexpected products response");
        }
        return items;
      })
      .catch((error) => {
        cachedProductsPromise = null;
        cachedProductsAt = 0;
        throw error;
      });
  }

  return cachedProductsPromise;
}

/**
 * Triggers `fetcher` only once `enabled` becomes true (section is in view),
 * with support for manual/auto retry on error.
 */
function useViewportFetch(enabled, fetcher) {
  const [state, setState] = useState({
    data: null,
    loading: false,
    error: false,
  });
  const [attempt, setAttempt] = useState(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  useEffect(() => {
    if (!enabled) return undefined;

    let active = true;
    setState((prev) => ({ ...prev, loading: true, error: false }));

    fetcherRef
      .current(attempt > 0)
      .then((data) => {
        if (active) {
          setState({ data, loading: false, error: false });
        }
      })
      .catch((error) => {
        console.error("Failed to load home section:", error);
        if (active) {
          setState({ data: null, loading: false, error: true });
        }
      });

    return () => {
      active = false;
    };
  }, [enabled, attempt]);

  const retry = useCallback(() => {
    setAttempt((count) => count + 1);
  }, []);

  return {
    ...state,
    isPending: !enabled || state.loading || (!state.error && state.data === null),
    retry,
  };
}

function mapProductCard(product, { isFlashSale = false, isNew = false } = {}) {
  return {
    slug: product.slug,
    title: product.title,
    image: product.images?.[0] ?? product.image ?? null,
    price: isFlashSale
      ? product.original_price ?? product.price
      : product.price ?? product.original_price,
    discountPrice: isFlashSale
      ? product.sale_price ?? product.discount_price ?? product.discountPrice ?? null
      : product.discount_price ?? product.discountPrice ?? null,
    mainCategory: product.mainCategory,
    createdAt: product.created_at ?? product.createdAt,
    ...(isNew ? { isNew: true } : {}),
  };
}

function LazyFlashSale() {
  const [ref, isInView] = useInViewOnce("0px");
  const { data, error } = useViewportFetch(isInView, async () => {
    const response = await api.get("/products/flash-sale");
    const items = response.data?.data;
    if (!Array.isArray(items)) {
      throw new Error("Unexpected flash sale products response");
    }
    return items.map((product) => mapProductCard(product, { isFlashSale: true }));
  });

  if (!isInView) {
    return <div ref={ref} aria-hidden="true" className="min-h-px" />;
  }

  if (error || !data || data.length === 0) {
    return null;
  }

  return (
    <ProductCollectionSection
      collection="flash-sale"
      description="Shop special prices on selected pieces while the offer lasts."
      eyebrow="LIMITED-TIME OFFERS"
      hideWhenEmpty
      highlight="Sale"
      products={data}
      title="Flash"
    />
  );
}

function LazyCategories() {
  const [ref, isInView] = useInViewOnce("0px");
  const { data, isPending, error, retry } = useViewportFetch(isInView, async () => {
    const response = await api.get("/categories");
    const categories = response.data?.data;
    if (!Array.isArray(categories)) {
      throw new Error("Unexpected categories response");
    }
    return categories.map((category, index) => ({
      id: category.id ?? category._id ?? index,
      name: category.name ?? "Category",
      slug: category.slug ?? "",
      mainCategory: category.mainCategory ?? "women",
      image: getAssetUrl(category.image),
    }));
  });

  if (isPending) {
    return (
      <div ref={ref}>
        <CategorySkeleton />
      </div>
    );
  }

  return (
    <div ref={ref} className="py-4 pt-8">
      <header>
        <Heading
          eyebrow="EXPLORE OUR COLLECTION"
          title="Shop by"
          highlight="Category"
          description="Explore our women and kids collections, and find the right style for every occasion."
        />
      </header>
      <main>
        {error ? (
          <HomeSectionError
            message="Categories could not be loaded right now."
            onRetry={retry}
          />
        ) : (
          <CategorySlider categories={data ?? []} />
        )}
      </main>
    </div>
  );
}

function LazyNewArrivals() {
  const [ref, isInView] = useInViewOnce("0px");
  const { data, isPending, error, retry } = useViewportFetch(isInView, async () => {
    const response = await api.get("/products/new-arrivals");
    const products = response.data?.data;
    if (!Array.isArray(products)) {
      throw new Error("Unexpected new arrivals response");
    }
    return products.map((product) => mapProductCard(product, { isNew: true }));
  });

  if (isPending) {
    return <div ref={ref} aria-hidden="true" className="min-h-px" />;
  }

  if (!error && (!data || data.length === 0)) {
    return null;
  }

  return (
    <section ref={ref} className="bg-cream px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
      <Heading
        eyebrow="JUST ARRIVED"
        title="New"
        highlight="Arrivals"
        description="Explore the latest additions to our collection."
      />

      {error ? (
        <HomeSectionError
          message="New arrivals could not be loaded right now."
          onRetry={retry}
        />
      ) : (
        <div className="mx-auto max-w-[92rem]">
          <NewArrivalsProducts products={data} />
        </div>
      )}
    </section>
  );
}

function LazyProductCollection({
  collection,
  eyebrow,
  title,
  highlight,
  description,
  skeletonTitle,
  visibleLimit = 8,
  fetcher,
}) {
  const [ref, isInView] = useInViewOnce("0px");
  const { data, isPending, error, retry } = useViewportFetch(isInView, fetcher);

  if (isPending) {
    return (
      <div ref={ref}>
        <ProductGridSkeleton count={4} title={skeletonTitle} />
      </div>
    );
  }

  return (
    <div ref={ref}>
      <ProductCollectionSection
        collection={collection}
        description={description}
        eyebrow={eyebrow}
        highlight={highlight}
        loadError={error}
        onRetry={retry}
        products={data ?? []}
        title={title}
        visibleLimit={visibleLimit}
      />
    </div>
  );
}

function LazyBanner({ children }) {
  const [ref, isInView] = useInViewOnce("0px");

  if (!isInView) {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className="mx-[2%] min-h-[460px] bg-[#f7f3f0] sm:min-h-[520px]"
      />
    );
  }

  return children;
}

function LazyHowItWorks() {
  const [ref, isInView] = useInViewOnce("0px");
  const { data, isPending, error, retry } = useViewportFetch(isInView, async () => {
    const response = await api.get("/how-it-works");
    const content = response.data?.data;
    if (!content || !Array.isArray(content.steps)) {
      throw new Error("Unexpected How It Works response");
    }
    return content;
  });

  if (isPending) {
    return (
      <div
        ref={ref}
        className="flex min-h-[40vh] items-center justify-center bg-beige/35 p-8"
      >
        <div className="h-8 w-48 animate-pulse rounded bg-plum/15" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <section ref={ref} className="bg-beige/35 px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
        <HomeSectionError
          message="How It Works content could not be loaded right now."
          onRetry={retry}
        />
      </section>
    );
  }

  return <HowItWorksSection compact content={data} />;
}

/**
 * Renders all below-the-fold homepage sections so each section only triggers
 * its API request and image downloads when scrolled into the viewport.
 */
export default function LazyHomeSections() {
  const fetchWomenProducts = useCallback(async (forceRefresh) => {
    const products = await fetchAllProducts(forceRefresh);
    return products
      .filter(
        (product) =>
          product.mainCategory === "women" && !product.isMotherChildMatching,
      )
      .map((product) => mapProductCard(product));
  }, []);

  const fetchKidsProducts = useCallback(async (forceRefresh) => {
    const products = await fetchAllProducts(forceRefresh);
    return products
      .filter((product) => product.mainCategory === "kids")
      .map((product) => mapProductCard(product));
  }, []);

  const fetchBestSelling = useCallback(async () => {
    const response = await api.get("/products/top-selling");
    const products = response.data?.data;
    if (!Array.isArray(products)) {
      throw new Error("Unexpected best sellers response");
    }
    return products
      .filter((product) => Number(product.stock) > 0)
      .map((product) => mapProductCard(product));
  }, []);

  const fetchMotherChildMatching = useCallback(async () => {
    const response = await api.get("/products/mother-child-matching");
    const products = response.data?.data;
    if (!Array.isArray(products)) {
      throw new Error("Unexpected mother-child matching products response");
    }
    return products.map((product) => mapProductCard(product));
  }, []);

  return (
    <>
      <LazyFlashSale />
      <LazyCategories />
      <LazyNewArrivals />

      <LazyBanner>
        <WomenCollection />
      </LazyBanner>

      <LazyProductCollection
        collection="women"
        description="Explore pieces curated for every beautiful moment."
        eyebrow="CURATED FOR HER"
        fetcher={fetchWomenProducts}
        highlight="Collection"
        skeletonTitle="Women's Collection"
        title="Women's"
      />

      <LazyBanner>
        <KidsCollection />
      </LazyBanner>

      <LazyProductCollection
        collection="kids"
        description="Explore comfortable styles made for every little adventure."
        eyebrow="MADE FOR LITTLE ONES"
        fetcher={fetchKidsProducts}
        highlight="Collection"
        skeletonTitle="Kids' Collection"
        title="Kids'"
      />

      <LazyProductCollection
        collection="best-sellers"
        description="Discover the styles our customers love most."
        eyebrow="MOST LOVED"
        fetcher={fetchBestSelling}
        highlight="Sellers"
        skeletonTitle="Best Sellers"
        title="Best"
      />

      <LazyProductCollection
        collection="mother-child-matching"
        description="Celebrate together with coordinated looks for mothers and their daughters or sons."
        eyebrow="MATCHING MOMENTS"
        fetcher={fetchMotherChildMatching}
        highlight="Matching"
        skeletonTitle="Mother & Child Matching"
        title="Mother & Child"
        visibleLimit={8}
      />

      <LazyHowItWorks />
    </>
  );
}
