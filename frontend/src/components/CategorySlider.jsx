"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";

export default function CategorySlider({ categories }) {
  if (!categories.length) return null;

  return (
    <section aria-label="Shop categories" className="category-slider px-4 pb-14 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[92rem]">
        <Swiper
          modules={[Autoplay, Pagination]}
          autoplay={{ delay: 4200, disableOnInteraction: false, pauseOnMouseEnter: true }}
          pagination={{ el: ".category-slider-pagination", clickable: true }}
          spaceBetween={16}
          slidesPerView={2}
          breakpoints={{
            640: { slidesPerView: 2, spaceBetween: 20 },
            1024: { slidesPerView: 4, spaceBetween: 24 },
          }}
        >
          {categories.map((category) => (
            <SwiperSlide key={category.id}>
              <article className="group relative h-[20rem] overflow-hidden bg-plum sm:h-[27rem] lg:h-[31rem]">
                {category.image ? (
                  <img
                    alt={category.name}
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    decoding="async"
                    loading="lazy"
                    src={category.image}
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                  <h3 className="font-serif text-xl font-semibold text-cream sm:text-3xl">
                    {category.name}
                  </h3>
                  <p className="mt-1 text-xs font-semibold tracking-wide text-cream/80 uppercase">
                    {category.mainCategory === "kids" ? "Kids" : "Women"}
                  </p>
                  <a
                    className="mt-3 inline-flex border border-cream bg-cream px-4 py-2 text-xs font-bold tracking-wide text-plum uppercase transition hover:border-rose-gold hover:bg-rose-gold sm:px-5 sm:py-2.5"
                    href={`/home/categories/${category.slug}`}
                  >
                    Shop now
                  </a>
                </div>
              </article>
            </SwiperSlide>
          ))}
        </Swiper>
        <div
          aria-label="Choose category slide"
          className="category-slider-pagination flex min-h-4 items-center justify-center gap-2 pt-6"
        />
      </div>
    </section>
  );
}
