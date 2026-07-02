import { FiShield, FiShoppingBag, FiTruck, FiUsers } from "react-icons/fi";

const services = [
  {
    icon: FiShoppingBag,
    title: "Curated Marketplace",
    description:
      "Browse handpicked, authentic handmade products from vetted vendors across Egypt.",
    photo:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=600&q=80",
    alt: "Curated handmade marketplace",
  },
  {
    icon: FiUsers,
    title: "Multi-Vendor Platform",
    description:
      "Every artisan runs their own storefront, so you shop directly from the maker.",
    photo:
      "https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=600&q=80",
    alt: "Artisan community",
  },
  {
    icon: FiShield,
    title: "Authenticity Guaranteed",
    description:
      "Each vendor and product is verified to ensure genuine, locally crafted work.",
    photo:
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80",
    alt: "Authentic handcrafted jewelry",
  },
  {
    icon: FiTruck,
    title: "Reliable Delivery",
    description:
      "Secure packaging and tracked shipping, delivered safely across Egypt.",
    photo:
      "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=600&q=80",
    alt: "Reliable delivery",
  },
];

export default function OurServices() {
  return (
    <section className="bg-bg py-20">
      <div className="mx-auto max-w-6xl px-4">

        {/* Header */}
        <div className="mx-auto mb-12 max-w-xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Our Services
          </span>
          <h2 className="mt-3 text-3xl font-semibold text-text">
            What makes Hirfaah different
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            We connect you with Egypt&apos;s artisans and give every vendor the
            tools to share their craft with the world.
          </p>
        </div>

        {/* Service cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({ icon: Icon, title, description, photo, alt }) => (
            <div
              key={title}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-white transition hover:shadow-md"
            >
              {/* Photo */}
              <div className="aspect-video w-full overflow-hidden bg-primary/10">
                <img
                  src={photo}
                  alt={alt}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>

              {/* Content */}
              <div className="flex flex-1 flex-col p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 transition group-hover:bg-primary/20">
                  <Icon size={18} className="text-primary" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-text">{title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
