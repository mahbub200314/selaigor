"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Observes an element and sets `isInView` to `true` once it enters (or nears)
 * the viewport, disconnecting afterwards so content stays mounted.
 */
export function useInViewOnce(rootMargin = "0px") {
  const ref = useRef(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    if (isInView) return undefined;
    const node = ref.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver === "undefined") {
      setIsInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0.01 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isInView, rootMargin]);

  return [ref, isInView];
}
