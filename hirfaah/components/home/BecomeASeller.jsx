import Link from "next/link";
import { FiArrowRight, FiCheckCircle } from "react-icons/fi";

const perks = [
  "Open your own storefront in minutes",
  "Reach customers across all of Egypt",
  "Keep full control of your products and prices",
];

export default function BecomeASeller() {
  return (
    <section className="bg-bg py-16">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 border border-border bg-secondary/5 px-6 py-12 sm:px-10 lg:grid-cols-2">
        <div>
          <span className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
            Become a Seller
          </span>

          <h2 className="mt-3 text-3xl font-semibold text-text">
            Share your craft with all of Egypt
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-muted">
            Hirfaah gives artisans and small workshops a dedicated storefront to sell
            authentic handmade products. Join our community of makers and turn your
            craft into a thriving business.
          </p>
        </div>

        <div className="flex flex-col items-start gap-6">
          <ul className="space-y-3">
            {perks.map((perk) => (
              <li key={perk} className="flex items-start gap-2 text-sm text-text">
                <FiCheckCircle size={18} className="mt-0.5 shrink-0 text-secondary" />
                <span>{perk}</span>
              </li>
            ))}
          </ul>

          <Link
            href="/become-a-seller"
            className="inline-flex items-center gap-2 border border-primary bg-primary px-6 py-3 text-sm font-medium text-text transition hover:opacity-90"
          >
            Apply to sell
            <FiArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
