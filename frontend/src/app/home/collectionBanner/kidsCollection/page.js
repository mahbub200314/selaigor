
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

const collection = {
  eyebrow: "Little Styles, Lasting Memories",
  title: ["LITTLE", "STYLES FOR", "LITTLE STARS"],
  description:
    "Discover adorable outfits, timeless essentials and playful styles made for every little moment.",
  buttonText: "TOP KIDS COLLECTION",
  buttonLink: "/shop?collection=top-kids",
  images: [
    {
      src: "https://i.pinimg.com/736x/8d/eb/55/8deb55ce68f538d83ca2bc3a8fa2b0d4.jpg",
      alt: "Kids clothing collection",
    },
    {
      src: "https://i.pinimg.com/736x/9e/53/1e/9e531e76d5bc9722d33629c0805777d1.jpg",
      alt: "Stylish children's fashion",
    },
  ],
};

const KidsCollection = () => {
  return (
    <section className="overflow-hidden bg-[#f7f3f0] px-5 py-12 sm:px-8 sm:py-16 lg:px-6 lg:py-20 mx-[2%]">
      <div className="mx-auto grid max-w-[1720px] grid-cols-1 items-center gap-9 md:grid-cols-[0.85fr_1.3fr_0.85fr] md:gap-5 lg:gap-8">

        {/* Left image — slightly lower */}
        <div className="hidden h-[380px] translate-y-8 overflow-hidden md:block lg:h-[480px] lg:translate-y-10">
          <img
            src={collection.images[0].src}
            alt={collection.images[0].alt}
            className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
            loading="lazy"
          />
        </div>

        {/* Center content */}
        <div className="flex flex-col items-center text-center">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-xs text-[#45413f] sm:text-sm">
            <span className="text-lg text-[#d99565]">◆</span>
            {collection.eyebrow}
          </div>

          <div className="relative">
            <span className="absolute -right-5 top-0 rotate-[-15deg] rounded-full bg-[#f4c19f] px-3 py-2 text-[10px] font-semibold tracking-wider text-[#5b4434] sm:-right-7 sm:text-xs">
              KIDS
            </span>

            <h2 className="font-sans text-4xl font-black leading-[1.02] tracking-[-0.045em] text-black sm:text-5xl lg:text-6xl xl:text-[76px]">
              {collection.title.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h2>
          </div>

          <p className="mt-7 max-w-lg text-sm leading-7 text-[#45413f] sm:text-base sm:leading-8">
            {collection.description}
          </p>

          <Link
            href={collection.buttonLink}
            className="group mt-7 inline-flex items-center gap-4 rounded-full bg-[#f4bd99] px-7 py-4 text-sm font-medium text-black transition-colors duration-300 hover:bg-[#e9a77d]"
          >
            {collection.buttonText}
            <FiArrowRight
              size={18}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Right image — slightly higher */}
        <div className="mx-auto h-[340px] w-full max-w-[360px] -translate-y-0 overflow-hidden md:h-[360px] md:max-w-none md:-translate-y-8 lg:h-[480px] lg:-translate-y-10">
          <img
            src={collection.images[1].src}
            alt={collection.images[1].alt}
            className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
            loading="lazy"
          />
        </div>

        {/* Additional image on mobile */}
        <div className="h-[280px] overflow-hidden md:hidden">
          <img
            src={collection.images[0].src}
            alt={collection.images[0].alt}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
};

export default KidsCollection;
