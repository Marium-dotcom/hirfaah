import { FiAward, FiHeart, FiMapPin } from "react-icons/fi";

const highlights = [
  {
    icon: FiHeart,
    title: "100% Handmade",
    description: "Every piece is crafted by hand, never mass-produced in a factory.",
  },
  {
    icon: FiMapPin,
    title: "Proudly Egyptian",
    description: "Sourced directly from artisans and small workshops across Egypt.",
  },
  {
    icon: FiAward,
    title: "Verified Vendors",
    description: "Each seller on Hirfaah is reviewed to guarantee authenticity.",
  },
];

export default function AboutUs() {
  return (
    <section className="bg-bg py-16">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 lg:grid-cols-2">
        <div className="relative h-72 w-full overflow-hidden border border-border bg-secondary/5 lg:h-full">
          <div className="flex h-full w-full items-center justify-center">
            <span className="text-sm font-medium tracking-wide text-secondary/60 uppercase">
              Crafted in Egypt
            </span>
          </div>
          <div className="absolute inset-0 border-4 border-primary/30 m-3" />
        </div>

        <div>
          <span className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
            About Us
          </span>

          <h2 className="mt-3 text-3xl font-semibold text-text">
            A marketplace for Egypt&apos;s finest hands
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-muted">
            Hirfaah brings together independent artisans and small workshops from across
            Egypt under one roof. We are a multi-vendor marketplace dedicated exclusively
            to authentic, handmade craftsmanship — pottery, textiles, jewelry, leatherwork,
            and more — each piece carrying the story and skill of the hands that made it.
          </p>

          <p className="mt-3 text-sm leading-relaxed text-muted">
            No mass production, no imitations. Just real heritage, made to last.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {highlights.map(({ icon: Icon, title, description }) => (
              <div key={title} className="border-l-2 border-primary pl-4">
                <Icon size={20} className="text-secondary" />
                <h3 className="mt-3 text-sm font-semibold text-text">{title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
