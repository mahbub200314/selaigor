
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

const collection = {
  eyebrow: "TIMELESS STYLE, CONSCIOUS CHOICES",
  title: ["WOMEN", "POPULAR", "COLLECTION"],
  description:
    "Discover thoughtfully curated styles, timeless designs and beautiful essentials for a more conscious wardrobe.",
  buttonText: "TOP WOMEN'S COLLECTION",
  buttonLink: "/shop?collection=top-women",

  images: [
    {
      src: "https://i.pinimg.com/736x/75/49/26/754926cca086b0a454cbf107994008aa.jpg",
      alt: "Elegant women's outfit",
    },
    {
      src: "https://i.pinimg.com/736x/1d/60/40/1d60409dc1a30e4b34af1c459f437e58.jpg",
      alt: "Women's fashion collection",
    },
    {
      src: "https://i.pinimg.com/1200x/60/aa/68/60aa684beba7ac4d08aec15b66190927.jpg",
      alt: "Modern women's style",
    },
  ],
};

const WomenCollection = () => {
  return (
    <section className="mx-[2%]  overflow-hidden bg-[#f7f3f0] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.7fr)] lg:gap-12">

        {/* Left content */}
        <div className="flex min-w-0 flex-col items-center justify-center text-center sm:items-start sm:text-left">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-xs text-[#45413f] shadow-sm sm:text-sm">
            <span className="text-lg text-[#d99565]">◆</span>
            {collection.eyebrow}
          </div>

          <h2 
          className="font-sans text-4xl font-black leading-[1.05] tracking-[-0.045em]
           text-[#241f1b] sm:text-5xl lg:text-6xl xl:text-7xl ">
            {collection.title.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h2>

          <p className="mt-7 max-w-md text-sm leading-7 text-[#45413f] sm:text-base sm:leading-8">
            {collection.description}
          </p>

          <Link
            href={collection.buttonLink}
            className="group mt-7 inline-flex max-w-full items-center gap-3 rounded-full bg-[#f4bd99] px-5 py-4 text-xs font-medium text-black transition-colors duration-300 hover:bg-[#e9a77d] sm:gap-4 sm:px-7 sm:text-sm"
          >
            {collection.buttonText}
            <FiArrowRight
              size={18}
              className="shrink-0 transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>

       
{/* Right image gallery — overlapping collage */}

{/* Right image gallery — overlapping collage */}
<div className="relative mx-auto h-[360px] w-full max-w-[650px] sm:h-[460px] lg:h-[520px]">

  {/* Left image */}
  <div className="absolute left-0 top-1/2 z-10 h-[220px] w-[36%] -translate-y-1/2 overflow-hidden sm:h-[300px] lg:h-[340px]">
    <img
      src={collection.images[0].src}
      alt={collection.images[0].alt}
      className="h-full w-full object-cover"
      loading="lazy"
    />
  </div>

  {/* Right image */}
  <div className="absolute right-0 top-1/2 z-10 h-[220px] w-[36%] -translate-y-1/2 overflow-hidden sm:h-[300px] lg:h-[340px]">
    <img
      src={collection.images[2].src}
      alt={collection.images[2].alt}
      className="h-full w-full object-cover"
      loading="lazy"
    />
  </div>

  {/* Center image — taller, same width */}
  <div className="absolute left-1/2 top-1/2 z-20 h-[300px] w-[36%] -translate-x-1/2 -translate-y-1/2 overflow-hidden border-[5px] border-white shadow-xl sm:h-[400px] sm:border-[7px] lg:h-[460px]">
    <img
      src={collection.images[1].src}
      alt={collection.images[1].alt}
      className="h-full w-full object-cover"
      loading="lazy"
    />
  </div>

</div>


      </div>
    </section>
  );
};

export default WomenCollection;
