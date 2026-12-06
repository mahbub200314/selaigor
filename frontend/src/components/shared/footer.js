
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { useInViewOnce } from "@/lib/useInViewOnce";

const footerData = {
  brand: {
    name: "SELAIGOR",
    description:
      "Discover timeless fashion, thoughtfully selected for your everyday style. Wear what feels like you.",
  },

  newsletter: {
    title: "A LITTLE STYLE IN YOUR INBOX",
    description:
      "Subscribe for new arrivals, exclusive offers and a little fashion inspiration.",
  },

  sections: [
    {
      title: "SHOP",
      links: [
        { label: "Women's Collection", href: "/shop?collection=women" },
        { label: "Kids' Collection", href: "/shop?collection=kids" },
        { label: "New Arrivals", href: "/shop?collection=new-arrivals" },
        { label: "Best Sellers", href: "/shop?collection=best-sellers" },
      ],
    },
    {
      title: "CUSTOMER CARE",
      links: [
        { label: "Contact Us", href: "/contact" },
        { label: "FAQs", href: "/faq" },
        { label: "Shipping & Delivery", href: "/shipping" },
        { label: "Returns & Exchanges", href: "/returns" },
        { label: "Track Your Order", href: "/track-order" },
      ],
    },
    {
      title: "ABOUT SELAIGOR",
      links: [
        { label: "Our Story", href: "/about" },
        { label: "Our Collections", href: "/collections" },
        { label: "Privacy Policy", href: "/privacy-policy" },
        { label: "Terms & Conditions", href: "/terms" },
      ],
    },
  ],

  copyrightText: "© 2026 SELAIGOR. All rights reserved.",

  socialLinks: [
    {
      label: "Facebook",
      href: "https://facebook.com/",
    },
    {
      label: "Instagram",
      href: "https://instagram.com/",
    },
    {
      label: "Pinterest",
      href: "https://pinterest.com/",
    },
  ],

  bottomLinks: [
    { label: "Privacy", href: "/privacy-policy" },
    { label: "Terms", href: "/terms" },
  ],

  developer: {
    name: "MAHBUBUR RAHMAN",
    href: "https://github.com/mahbub200314",
  },
};

export default function Footer() {
  const [footerRef, isFooterInView] = useInViewOnce("0px");
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [content, setContent] = useState({
    socialLinks: footerData.socialLinks,
    copyrightText: footerData.copyrightText,
  });

  useEffect(() => {
    if (!isFooterInView) return undefined;

    let active = true;
    api.get("/footer")
      .then((response) => {
        const data = response.data?.data;
        if (
          !data ||
          !Array.isArray(data.socialLinks) ||
          typeof data.copyrightText !== "string"
        ) {
          throw new Error("Unexpected footer content response.");
        }
        if (active) setContent(data);
      })
      .catch((error) => {
        console.error("Unable to load footer content:", error);
      });

    return () => {
      active = false;
    };
  }, [isFooterInView]);

  useEffect(() => {
    if (!feedback) return undefined;
    const timeoutId = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timeoutId);
  }, [feedback]);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setIsSubmitting(true);

    try {
      await api.post("/newsletter/subscribe", { email });
      setEmail("");
      setFeedback({
        type: "success",
        message: "Success! From now on, we’ll email you about new arrivals and flash sales.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message ||
          "We could not complete your subscription. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer ref={footerRef} className="bg-[#171714] text-white">
      {/* Newsletter section */}
      <div className="border-b border-white/15">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:px-8 md:grid-cols-2 md:items-center md:py-16 lg:px-12">
          <div>
            <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-[#e7bda9]">
              {footerData.newsletter.title}
            </p>

            <h2 className="max-w-xl text-2xl font-semibold leading-tight sm:text-3xl lg:text-4xl">
              GOOD STYLE.
              <br />
              GREAT STORIES.
            </h2>

            <p className="mt-4 max-w-md text-sm leading-7 text-white/60">
              {footerData.newsletter.description}
            </p>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="flex w-full max-w-xl flex-col gap-3 sm:flex-row md:ml-auto"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address"
              className="min-w-0 flex-1 border border-white/20 bg-transparent px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/40 focus:border-[#e7bda9]"
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#e7bda9] px-6 py-3.5 text-xs font-bold tracking-widest text-[#171714] transition hover:bg-white disabled:cursor-wait disabled:opacity-70"
            >
              {isSubmitting ? "SUBSCRIBING..." : "SUBSCRIBE"}
            </button>
          </form>
          {feedback?.type === "error" && (
            <p className="text-sm text-red-300 md:col-start-2 md:ml-auto" role="alert">
              {feedback.message}
            </p>
          )}
        </div>
      </div>

      {feedback?.type === "success" && (
        <div
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 border border-emerald-200/30 bg-[#20241f] p-4 text-white shadow-2xl"
          role="status"
          aria-live="polite"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-base font-bold text-white" aria-hidden="true">
            ✓
          </span>
          <p className="flex-1 text-sm leading-6">{feedback.message}</p>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Close subscription confirmation"
            className="ml-1 text-xl leading-none text-white/70 transition hover:text-white"
          >
            ×
          </button>
        </div>
      )}

      {/* Main footer */}
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:py-16 lg:px-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-10">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-2">
            <Link
              href="/"
              className="inline-block text-3xl font-black tracking-[0.16em] sm:text-4xl"
            >
              {footerData.brand.name}
              <span className="text-[#e7bda9]">.</span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-white/55">
              {footerData.brand.description}
            </p>

            <div className="mt-6 flex flex-wrap gap-5">
              {content.socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-white/70 transition hover:text-[#e7bda9]"
                >
                  {social.label}
                  <span className="ml-1">↗</span>
                </a>
              ))}
            </div>
          </div>

          {/* Link sections */}
          {footerData.sections.map((section) => (
            <div key={section.title}>
              <h3 className="mb-5 text-xs font-bold tracking-[0.16em] text-white">
                {section.title}
              </h3>

              <ul className="space-y-3.5">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/55 transition hover:text-[#e7bda9]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-6 text-center sm:px-8 md:flex-row md:text-left lg:px-12">
          <p className="text-xs text-white/45">
            {content.copyrightText}
          </p>

          <div className="flex gap-5">
            {footerData.bottomLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-xs text-white/45 transition hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <a
            href={footerData.developer.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] font-semibold tracking-[0.15em] text-white/60 transition hover:text-[#e7bda9] sm:text-xs"
          >
            DEVELOPED BY{" "}
            <span className="text-[#e7bda9]">
              {footerData.developer.name}
            </span>
            <span className="ml-1">↗</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
