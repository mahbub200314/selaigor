import Link from "next/link";
import Heading from "@/components/heading";

export default function HowItWorksSection({ content, compact = false }) {
  if (!content || !Array.isArray(content.steps)) {
    return null;
  }

  const steps = content.steps;

  return (
    <section className="bg-beige/35 px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
      <div className="mx-auto max-w-[92rem]">
        <Heading
          description={content.description}
          eyebrow="MADE TO FIT YOUR MOMENTS"
          highlight={content.title}
          title=""
        />

        <ol className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {/* Render backend-managed steps so the homepage and guide stay in sync. */}
          {steps.map((step) => (
            <li
              className="border border-plum/10 bg-cream p-5 sm:p-6"
              key={step.number}
            >
              <span className="grid size-10 place-items-center rounded-full bg-burgundy text-sm font-bold text-cream">
                {String(step.number).padStart(2, "0")}
              </span>
              <h3 className="mt-5 font-serif text-xl font-semibold text-plum">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-plum/70">
                {step.description}
              </p>
            </li>
          ))}
        </ol>

        {compact && (
          <div className="mt-8 text-center">
            <Link
              className="inline-flex items-center gap-2 border border-plum px-7 py-3 text-sm font-semibold text-plum transition hover:bg-plum hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plum"
              href="/how-it-works"
            >
              Learn how Selaigor works
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
