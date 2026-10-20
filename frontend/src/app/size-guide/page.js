import api from "@/lib/axios";
import Image from "next/image";

export const instant = false;

export default async function SizeGuidePage() {
  let content;

  try {
    const response = await api.get("/size-guide");
    content = response.data?.data;

    if (
      !content ||
      !Array.isArray(content.sections) ||
      content.sections.length !== 6 ||
      !Array.isArray(content.measurements)
    ) {
      throw new Error("Unexpected Size Guide response");
    }
  } catch (error) {
    console.error("Unable to fetch Size Guide content:", error);
    throw error;
  }

  return (
    <main className="min-h-screen bg-cream px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <div className="mx-auto max-w-5xl">
        <header className="mx-auto mb-10 max-w-3xl text-center">
          <p className="text-xs font-bold tracking-[0.24em] text-rose-gold uppercase">FIND YOUR FIT</p>
          <h1 className="mt-3 font-serif text-4xl font-semibold text-plum sm:text-5xl">
            {content.title}
          </h1>
          <p className="mt-4 text-sm leading-7 text-plum/70 sm:text-base">
            {content.description}
          </p>
        </header>

        <section aria-label="Body measurement diagrams" className="mb-12 grid gap-6 md:grid-cols-2">
          {[
            {
              audience: "Women",
              image: content.womenImageUrl,
              alt: "Women's body measurement guide showing where to measure",
            },
            {
              audience: "Kids",
              image: content.kidsImageUrl,
              alt: "Kids' body measurement guide showing where to measure",
            },
          ].map((guide) => (
            <figure className="border border-plum/10 bg-white p-4 sm:p-6" key={guide.audience}>
              <figcaption className="mb-4 font-serif text-2xl font-semibold text-plum">
                {guide.audience} measurement guide
              </figcaption>
              <div className="relative aspect-[4/5] overflow-hidden bg-beige/40">
                <Image
                  alt={guide.alt}
                  className="object-contain"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  src={guide.image}
                />
              </div>
            </figure>
          ))}
        </section>

        <section aria-labelledby="measurement-chart-title" className="mb-12">
          <header className="mb-5">
            <p className="text-xs font-bold tracking-[0.2em] text-rose-gold uppercase">MEASUREMENT CHART</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-plum" id="measurement-chart-title">
              Where and how to measure
            </h2>
            <p className="mt-2 text-sm leading-6 text-plum/70">
              Use a soft tape and keep it level without pulling tight. Product size charts show the numeric measurements for each style.
            </p>
          </header>

          <div className="grid gap-6 lg:grid-cols-2">
            {[
              { audience: "women", title: "Women" },
              { audience: "kids", title: "Kids" },
            ].map((group) => (
              <div className="overflow-x-auto border border-plum/10 bg-white" key={group.audience}>
                <table className="w-full min-w-[24rem] text-left text-sm">
                  <caption className="bg-beige px-4 py-3 text-left font-serif text-xl font-semibold text-plum">
                    {group.title} body measurements
                  </caption>
                  <thead className="bg-beige/50 text-plum">
                    <tr>
                      <th className="px-4 py-3">Body part</th>
                      <th className="px-4 py-3">How to measure</th>
                    </tr>
                  </thead>
                  <tbody>
                    {content.measurements
                      .filter((measurement) => measurement.audience === group.audience)
                      .map((measurement) => (
                        <tr className="border-t border-plum/10 align-top" key={measurement.bodyPart}>
                          <th className="whitespace-nowrap px-4 py-3 font-semibold">{measurement.bodyPart}</th>
                          <td className="px-4 py-3 leading-6 text-plum/70">{measurement.howToMeasure}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </section>

        <ol className="space-y-4">
          {/* Render size-only help text from the database so admin edits appear here automatically. */}
          {content.sections.map((section) => (
            <li
              className="grid gap-4 border border-plum/10 bg-white p-5 sm:grid-cols-[3.5rem_1fr] sm:p-7"
              key={section.number}
            >
              <span className="grid size-11 place-items-center rounded-full bg-burgundy font-bold text-cream">
                {String(section.number).padStart(2, "0")}
              </span>
              <div>
                <h2 className="font-serif text-2xl font-semibold text-plum">
                  {section.title}
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-7 text-plum/70 sm:text-base">
                  {section.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
