import Image from "next/image";
import { FiAward, FiHeart, FiMapPin, FiPackage } from "react-icons/fi";
import { getTranslations } from "next-intl/server";

const STATS = [
  { value: "500+", key: "artisans" },
  { value: "12K+", key: "items" },
  { value: "27", key: "governorates" },
  { value: "100%", key: "authentic" },
];

const HIGHLIGHTS = [
  { icon: FiHeart, key: "handmade" },
  { icon: FiMapPin, key: "egyptian" },
  { icon: FiAward, key: "verified" },
  { icon: FiPackage, key: "shipping" },
];

const PHOTOS = [
  {
    src: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=600&q=80",
    alt: "Handmade pottery",
  },
  {
    src: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80",
    alt: "Woven textiles",
  },
  {
    src: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80",
    alt: "Handcrafted jewelry",
  },
  {
    src: "https://images.unsplash.com/photo-1504198453319-5ce911bafcde?auto=format&fit=crop&w=600&q=80",
    alt: "Artisan at work",
  },
];

export default async function AboutUs() {
  const t = await getTranslations("about");

  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-6xl px-4">

        <div className="mb-12 text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            {t("label")}
          </span>
          <h2 className="mt-3 text-3xl font-semibold text-text md:text-4xl">
            {t("title")}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted">
            {t("description")}
          </p>
        </div>

        {/* Stats bar */}
        <div className="mb-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4">
          {STATS.map(({ value, key }) => (
            <div
              key={key}
              className="flex flex-col items-center justify-center gap-1 bg-white px-6 py-8"
            >
              <span className="text-3xl font-bold text-primary">{value}</span>
              <span className="text-xs text-muted">{t(`stats.${key}`)}</span>
            </div>
          ))}
        </div>

        {/* Two-column: image mosaic + highlights */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">

          {/* Image mosaic */}
          <div className="grid grid-cols-2 gap-3">
            {PHOTOS.map((photo, i) => (
              <div key={i} className="relative aspect-square overflow-hidden rounded-2xl bg-primary/10">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition duration-500 hover:scale-105"
                />
              </div>
            ))}
          </div>

          {/* Highlights grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {HIGHLIGHTS.map(({ icon: Icon, key }) => (
              <div
                key={key}
                className="flex flex-col gap-3 rounded-2xl border border-border p-5 transition hover:border-primary hover:shadow-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <Icon size={18} className="text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-text">{t(`highlights.${key}.title`)}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {t(`highlights.${key}.desc`)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
