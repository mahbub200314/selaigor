import Link from "next/link";
import { FiArrowLeft, FiHome, FiShoppingBag } from "react-icons/fi";

export default function NotFound() {
  return (
    <main className="relative flex min-h-[68vh] flex-1 items-center justify-center overflow-hidden bg-[#f7f1ea] px-5 py-16">
      <div className="absolute -left-24 top-10 h-64 w-64 rounded-full bg-dusty-rose/20 blur-3xl" />
      <div className="absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-rose-gold/20 blur-3xl" />

      <section className="relative w-full max-w-2xl text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-rose-gold/40 bg-white/70 text-3xl text-burgundy shadow-sm">
          <FiShoppingBag />
        </div>
        <p className="mt-7 font-semibold tracking-[0.32em] text-rose-gold">ERROR 404</p>
        <h1 className="mt-3 text-5xl font-bold tracking-tight text-plum sm:text-7xl">Lost in style?</h1>
        <p className="mx-auto mt-5 max-w-md text-base leading-7 text-plum/65 sm:text-lg">
          The page you&apos;re looking for has moved, or never made it to our collection.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="inline-flex items-center justify-center gap-2 rounded-lg bg-burgundy px-6 py-3 font-semibold text-white transition hover:bg-plum">
            <FiHome /> Back to home
          </Link>
          <Link href="/shop" className="inline-flex items-center justify-center gap-2 rounded-lg border border-burgundy/30 bg-white/70 px-6 py-3 font-semibold text-burgundy transition hover:border-burgundy hover:bg-white">
            <FiArrowLeft /> Continue shopping
          </Link>
        </div>
      </section>
    </main>
  );
}
