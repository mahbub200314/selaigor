"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function HomeSectionError({ message, onRetry }) {
  const router = useRouter();
  const [retrying, setRetrying] = useState(false);

  const handleRetry = () => {
    setRetrying(true);
    if (onRetry) {
      onRetry();
    } else {
      router.refresh();
    }
  };

  useEffect(() => {
    // Automatically retry once after 4 seconds to recover seamlessly from backend cold start
    const timer = setTimeout(() => {
      setRetrying(true);
      if (onRetry) {
        onRetry();
      } else {
        router.refresh();
      }
    }, 4000);

    return () => clearTimeout(timer);
  }, [onRetry, router]);

  return (
    <div
      className="mx-auto flex max-w-[92rem] flex-wrap items-center justify-center gap-3 px-4 py-10 text-center text-sm text-plum/70"
      role="alert"
    >
      <p>{message}</p>
      <button
        className="font-semibold text-burgundy underline underline-offset-4 disabled:opacity-60"
        onClick={handleRetry}
        disabled={retrying}
        type="button"
      >
        {retrying ? "Connecting…" : "Try again"}
      </button>
    </div>
  );
}
