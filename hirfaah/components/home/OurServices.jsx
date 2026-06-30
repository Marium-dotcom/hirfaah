import { FiShield, FiShoppingBag, FiTruck, FiUsers } from "react-icons/fi";

const services = [
  {
    icon: FiShoppingBag,
    title: "Curated Marketplace",
    description:
      "Browse handpicked, authentic handmade products from vetted vendors across Egypt.",
  },
  {
    icon: FiUsers,
    title: "Multi-Vendor Platform",
    description:
      "Every artisan runs their own storefront, so you shop directly from the maker.",
  },
  {
    icon: FiShield,
    title: "Authenticity Guaranteed",
    description:
      "Each vendor and product is verified to ensure genuine, locally crafted work.",
  },
  {
    icon: FiTruck,
    title: "Reliable Delivery",
    description:
      "Secure packaging and tracked shipping, delivered safely across Egypt.",
  },
];

export default function OurServices() {
  return (
    <section className="bg-secondary/5 py-16">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-xl text-center">
          <span className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
            Our Services
          </span>
          <h2 className="mt-3 text-3xl font-semibold text-text">
            What makes Hirfaah different
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            We connect you with Egypt&apos;s artisans and give every vendor the tools to
            share their craft with the world.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="group border border-border bg-white p-6 text-center transition hover:border-primary"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center border border-primary/30 bg-primary/10 transition group-hover:bg-primary/20">
                <Icon size={20} className="text-secondary" />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-text">{title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
