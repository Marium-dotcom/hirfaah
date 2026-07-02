import { FiAward, FiHeart, FiMapPin, FiPackage } from "react-icons/fi";

const stats = [
  { value: "500+", label: "Artisans" },
  { value: "12K+", label: "Handmade items" },
  { value: "27", label: "Governorates" },
  { value: "100%", label: "Authentic" },
];

const highlights = [
  {
    icon: FiHeart,
    title: "100% Handmade",
    description:
      "Every piece is crafted by hand, never mass-produced in a factory.",
  },
  {
    icon: FiMapPin,
    title: "Proudly Egyptian",
    description:
      "Sourced directly from artisans and small workshops across Egypt.",
  },
  {
    icon: FiAward,
    title: "Verified Vendors",
    description:
      "Each seller on Hirfaah is reviewed to guarantee authenticity.",
  },
  {
    icon: FiPackage,
    title: "Ships Nationwide",
    description:
      "We connect buyers all over Egypt with makers in every corner of the country.",
  },
];

export default function AboutUs() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-6xl px-4">

        {/* Top label + heading — centered like Etsy section headers */}
        <div className="mb-12 text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Our story
          </span>
          <h2 className="mt-3 text-3xl font-semibold text-text md:text-4xl">
            A marketplace for Egypt&apos;s finest hands
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted">
            Hirfaah brings independent artisans and small workshops from across Egypt
            under one roof — pottery, textiles, jewelry, leatherwork and more. No mass
            production, no imitations. Just real heritage, made to last.
          </p>
        </div>

        {/* Stats bar */}
        <div className="mb-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4">
          {stats.map(({ value, label }) => (
            <div
              key={label}
              className="flex flex-col items-center justify-center gap-1 bg-white px-6 py-8"
            >
              <span className="text-3xl font-bold text-primary">{value}</span>
              <span className="text-xs text-muted">{label}</span>
            </div>
          ))}
        </div>

        {/* Two-column: image mosaic + highlights */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">

          {/* Image mosaic — 2×2 grid */}
          <div className="grid grid-cols-2 gap-3">
            {[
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
            ].map((photo, i) => (
              <div key={i} className="aspect-square overflow-hidden rounded-2xl bg-primary/10">
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className="h-full w-full object-cover transition duration-500 hover:scale-105"
                />
              </div>
            ))}
          </div>

          {/* Highlights grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {highlights.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="flex flex-col gap-3 rounded-2xl border border-border p-5 transition hover:border-primary hover:shadow-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <Icon size={18} className="text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-text">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {description}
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
