import Image from "next/image";
import { FiShield, FiShoppingBag, FiTruck, FiUsers } from "react-icons/fi";
import { getTranslations } from "next-intl/server";

const SERVICES = [
  {
    icon: FiShoppingBag,
    key: "marketplace",
    photo: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=600&q=80",
    alt: "Curated handmade marketplace",
  },
  {
    icon: FiUsers,
    key: "vendors",
    photo: "https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=600&q=80",
    alt: "Artisan community",
  },
  {
    icon: FiShield,
    key: "authenticity",
    photo: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80",
    alt: "Authentic handcrafted jewelry",
  },
  {
    icon: FiTruck,
    key: "delivery",
    photo: "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=600&q=80",
    alt: "Reliable delivery",
  },
];

export default async function OurServices() {
  const t = await getTranslations("services");

  return (
    <section className="bg-bg py-20">
      <div className="mx-auto max-w-6xl px-4">

        <div className="mx-auto mb-12 max-w-xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            {t("label")}
          </span>
          <h2 className="mt-3 text-3xl font-semibold text-text">
            {t("title")}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {t("subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map(({ icon: Icon, key, photo, alt }) => (
            <div
              key={key}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-white transition hover:shadow-md"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-primary/10">
                <Image
                  src={photo}
                  alt={alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 transition group-hover:bg-primary/20">
                  <Icon size={18} className="text-primary" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-text">{t(`items.${key}.title`)}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {t(`items.${key}.desc`)}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
