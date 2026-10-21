"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { IoIosArrowDropleft, IoIosArrowDropright } from "react-icons/io";
import { Autoplay, EffectFade, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/navigation";
import "swiper/css/pagination";

export default function HeroSlider({ slides }) {
  const sliderRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [swiperInstance, setSwiperInstance] = useState(null);

  useGSAP(
    () => {
      const content = sliderRef.current?.querySelector(
        ".swiper-slide-active [data-hero-content]"
      );

      if (!content) return;

      gsap.fromTo(
        content.children,
        { autoAlpha: 0, y: 38 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.12,
          delay: 0.18,
        }
      );
    },
    { dependencies: [activeIndex], scope: sliderRef, revertOnUpdate: true }
  );

  if (!slides.length) {
    return (
      <section className="flex h-[80vh] min-h-[520px] items-center justify-center bg-plum text-cream">
        <p className="text-sm tracking-[0.2em] uppercase">New collection coming soon</p>
      </section>
    );
  }

  return (
    <section
      ref={sliderRef}
      aria-label="Featured collections"
      className="hero-slider relative"
    >
      <Swiper
        modules={[Autoplay, EffectFade, Pagination]}
        autoplay={{ delay: 5500, disableOnInteraction: false, pauseOnMouseEnter: true }}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        loop={slides.length > 1}
        pagination={{ clickable: true }}
        slidesPerView={1}
        speed={900}
        onSwiper={setSwiperInstance}
        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={slide.id}>
            <article className="relative flex h-[80vh] min-h-[520px] items-center overflow-hidden bg-plum sm:h-[85vh] lg:h-[90vh]">
              {slide.image && (
                <img
                  alt={slide.title}
                  className="absolute inset-0 h-full w-full object-cover"
                  decoding="async"
                  fetchPriority={index === 0 ? "high" : "auto"}
                  loading={index === 0 ? "eager" : "lazy"}
                  src={slide.image}
                />
              )}
              <div className="absolute inset-0 bg-black/50" />
              <div className="absolute inset-0 bg-gradient-to-r from-plum/65 via-black/25 to-transparent" />

              <div className="relative z-10 mx-auto w-full max-w-7xl px-6 sm:px-10 lg:px-16">
                <div data-hero-content className="max-w-2xl text-cream">
                  <p className="mb-5 text-xs font-semibold tracking-[0.28em] text-rose-gold uppercase sm:text-sm">
                    {slide.category}
                  </p>
                  <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                    {slide.title}
                  </h1>
                  <p className="mt-6 max-w-xl text-base leading-7 text-cream/85 sm:text-lg sm:leading-8">
                    {slide.description}
                  </p>
                  <a
                    className="mt-9 inline-flex items-center gap-3 rounded-full bg-rose-gold px-6 py-3 text-sm font-bold tracking-wide text-plum transition duration-300 hover:-translate-y-0.5 hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream"
                    href={slide.buttonLink}
                  >
                    {slide.buttonText}
                    <span aria-hidden="true">→</span>
                  </a>
                </div>
              </div>
            </article>
          </SwiperSlide>
        ))}
      </Swiper>

      {slides.length > 1 && (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 mx-auto flex w-full max-w-[92rem] -translate-y-1/2 justify-between px-4 sm:px-7 lg:px-10">
          <button
            aria-label="Previous slide"
            className="pointer-events-auto grid size-11 place-items-center rounded-full border border-cream/50 bg-plum/45 text-cream shadow-lg backdrop-blur-sm transition duration-300 hover:scale-105 hover:border-rose-gold hover:bg-rose-gold hover:text-plum focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream"
            onClick={() => swiperInstance?.slidePrev()}
            type="button"
          >
            <IoIosArrowDropleft aria-hidden="true" size={30} />
          </button>
          <button
            aria-label="Next slide"
            className="pointer-events-auto grid size-11 place-items-center rounded-full border border-cream/50 bg-plum/45 text-cream shadow-lg backdrop-blur-sm transition duration-300 hover:scale-105 hover:border-rose-gold hover:bg-rose-gold hover:text-plum focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream"
            onClick={() => swiperInstance?.slideNext()}
            type="button"
          >
            <IoIosArrowDropright aria-hidden="true" size={30} />
          </button>
        </div>
      )}
    </section>
  );
}
