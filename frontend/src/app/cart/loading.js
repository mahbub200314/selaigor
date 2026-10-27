export default function CartLoading() {
  return (
    <main className="mx-auto min-h-[65vh] max-w-5xl px-4 py-12 bg-cream sm:px-6">
      <div className="h-9 w-44 rounded-md bg-plum/20 animate-pulse mb-8" />

      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex items-center gap-4 rounded-xl border border-plum/10 bg-white p-4"
          >
            <div className="size-20 rounded-lg bg-beige animate-pulse shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/2 rounded bg-plum/15 animate-pulse" />
              <div className="h-3 w-1/4 rounded bg-plum/10 animate-pulse" />
            </div>
            <div className="h-5 w-20 rounded bg-burgundy/25 animate-pulse" />
          </div>
        ))}
      </div>
    </main>
  );
}

