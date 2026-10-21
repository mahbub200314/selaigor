"use client";

import { useRouter } from "next/navigation";

export default function HomeSectionError({ message }) {
  const router = useRouter();

  return (
    <div
      className="mx-auto flex max-w-[92rem] flex-wrap items-center justify-center gap-3 px-4 py-10 text-center text-sm text-plum/70"
      role="alert"
    >
      <p>{message}</p>
      <button
        className="font-semibold text-burgundy underline underline-offset-4"
        onClick={() => router.refresh()}
        type="button"
      >
        Try again
      </button>
    </div>
  );
}
