"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const slides = [
  {
    image:
      "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=1600&q=80&auto=format&fit=crop",
    title: "Handcrafted with heart",
    subtitle: "Authentic pottery and ceramics shaped by Egyptian artisans",
  },
  {
    image:
      "https://images.unsplash.com/photo-1528283648649-33347faa5d9e?w=1600&q=80&auto=format&fit=crop",
    title: "Every piece has a story",
    subtitle: "From the potter's wheel to your home, made by hand",
  },
  {
    image:
      "https://images.unsplash.com/photo-1606722590583-6951b5ea92ad?w=1600&q=80&auto=format&fit=crop",
    title: "Jewelry made with care",
    subtitle: "Discover handmade jewelry from small Egyptian workshops",
  },
  {
    image:
      "https://images.unsplash.com/photo-1601979031925-424e53b6caaa?w=1600&q=80&auto=format&fit=crop",
    title: "Crafted leather, made to last",
    subtitle: "Support local artisans keeping traditional leatherwork alive",
  },
];

export default function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6000);

    return () => clearInterval(timer);
  }, []);

  const goTo = (index) => {
    setActiveIndex((index + slides.length) % slides.length);
  };

  return (
    <section className="relative h-[70vh] min-h-[420px] w-full overflow-hidden bg-text">
      {slides.map((slide, index) => (
        <div
          key={slide.image}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === activeIndex ? "opacity-100" : "opacity-0"
          }`}
        >
          <img
            src={slide.image}
            alt={slide.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/45" />
        </div>
      ))}

      <div className="relative flex h-full w-full items-center px-4">
        <div className="mx-auto w-full max-w-6xl">
          <div className="max-w-xl">
            <span className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">
              Hirfaah
            </span>
            <h1 className="mt-4 text-4xl font-semibold text-white sm:text-5xl">
              {slides[activeIndex].title}
            </h1>
            <p className="mt-4 text-base text-white/85">
              {slides[activeIndex].subtitle}
            </p>

            <Link
              href="#categories"
              className="mt-8 inline-flex items-center border border-primary bg-primary px-6 py-3 text-sm font-medium text-text transition hover:opacity-90"
            >
              Shop handmade products
            </Link>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => goTo(activeIndex - 1)}
        aria-label="Previous slide"
        className="absolute left-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-white/40 bg-black/30 text-white transition hover:bg-black/50"
      >
        <FiChevronLeft size={20} />
      </button>

      <button
        type="button"
        onClick={() => goTo(activeIndex + 1)}
        aria-label="Next slide"
        className="absolute right-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-white/40 bg-black/30 text-white transition hover:bg-black/50"
      >
        <FiChevronRight size={20} />
      </button>

      <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2">
        {slides.map((slide, index) => (
          <button
            key={slide.image}
            type="button"
            onClick={() => goTo(index)}
            aria-label={`Go to slide ${index + 1}`}
            className={`h-2 transition-all ${
              index === activeIndex ? "w-6 bg-primary" : "w-2 bg-white/60"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
