
export default function Heading({
  eyebrow = "EXPLORE OUR COLLECTION",
  title = "Shop by",
  highlight = "Category",
  description = "Discover the latest trends in women's clothing. From casual wear to festive attire, find your perfect style in every category.",
  className = "",
}) {
  return (
    <div className={`mx-auto mb-10 max-w-3xl px-4 text-center ${className}`}>
      {/* Eyebrow */}
      <div className="mb-3 flex items-center justify-center gap-3">
        <span className="h-px w-10 bg-dusty-rose" />

        <p className="text-xs font-medium uppercase tracking-[0.28em] text-burgundy sm:text-sm">
          {eyebrow}
        </p>

        <span className="h-px w-10 bg-dusty-rose" />
      </div>

      {/* Main heading */}
      <h2 className="font-serif text-4xl font-medium leading-tight tracking-tight text-plum sm:text-5xl md:text-6xl">
        {title}{" "}
        <span className="text-burgundy">{highlight}</span>
      </h2>

      {/* Description */}
      {description && (
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-plum/70 sm:text-base md:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}
