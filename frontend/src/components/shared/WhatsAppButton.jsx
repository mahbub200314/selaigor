"use client";

import { useEffect, useState } from "react";

const WHATSAPP_NUMBER = "8801727635462";
const WHATSAPP_MESSAGE = "হ্যালো! Selaigor থেকে কিছু জানতে চাই।";

export default function FloatingButtons() {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      // 100vh scroll করলে scroll-to-top বাটন দেখাবে
      setShowScrollTop(window.scrollY > window.innerHeight);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

  return (
    <div className="fixed bottom-6 right-5 z-[9999] flex flex-col items-center gap-3 sm:bottom-8 sm:right-7">
      {/* Scroll to Top Button — 100vh scroll করলে দেখাবে */}
      <button
        onClick={scrollToTop}
        aria-label="উপরে যান"
        className={`grid h-11 w-11 place-items-center rounded-full bg-burgundy text-cream shadow-lg transition-all duration-300 hover:scale-105 hover:bg-plum hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy ${
          showScrollTop
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        }`}
        type="button"
      >
        {/* Up arrow icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <polyline points="18 15 12 9 6 15" />
        </svg>
      </button>

      {/* WhatsApp Button — সবসময় দেখাবে, গোল, শুধু আইকন */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp-এ যোগাযোগ করুন"
        style={{ width: "52px", height: "52px" }}
        className="grid place-items-center rounded-full bg-[#25D366] shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 32 32"
          className="h-7 w-7 fill-white"
          aria-hidden="true"
        >
          <path d="M16.003 2C8.28 2 2 8.28 2 16.003c0 2.47.648 4.786 1.775 6.8L2 30l7.394-1.737A13.94 13.94 0 0 0 16.003 30C23.72 30 30 23.72 30 16.003 30 8.28 23.72 2 16.003 2zm0 25.455a11.41 11.41 0 0 1-5.82-1.592l-.418-.248-4.388 1.031 1.063-4.283-.272-.44a11.41 11.41 0 0 1-1.71-6.017c0-6.318 5.14-11.455 11.455-11.455 6.315 0 11.455 5.137 11.455 11.455 0 6.315-5.14 11.549-11.365 11.549zm6.286-8.596c-.344-.172-2.038-1.005-2.354-1.12-.317-.115-.548-.172-.778.172-.23.344-.893 1.12-1.095 1.35-.2.23-.403.259-.747.086-.344-.172-1.452-.535-2.768-1.706-1.022-.912-1.713-2.038-1.913-2.382-.2-.344-.021-.53.15-.702.155-.155.344-.402.516-.603.17-.2.228-.344.344-.574.114-.23.057-.432-.03-.603-.086-.172-.778-1.878-1.066-2.573-.28-.672-.565-.58-.778-.59l-.661-.012c-.23 0-.603.086-.919.432-.316.344-1.206 1.178-1.206 2.87s1.234 3.333 1.406 3.563c.172.23 2.428 3.706 5.882 5.195.823.355 1.464.567 1.963.726.825.263 1.576.226 2.17.137.661-.1 2.038-.833 2.325-1.636.287-.803.287-1.49.2-1.636-.086-.145-.315-.23-.66-.402z" />
        </svg>
      </a>
    </div>
  );
}
