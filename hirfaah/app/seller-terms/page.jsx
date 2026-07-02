import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations("sellerTerms");
  return { title: t("title") };
}

const sectionKeys = [
  "eligibility",
  "verification",
  "products",
  "orders",
  "fees",
  "privacy",
  "suspension",
  "changes",
];

export default async function SellerTermsPage() {
  const t = await getTranslations("sellerTerms");

  return (
    <main className="min-h-screen bg-secondary/5 px-4 py-12">
      <div className="mx-auto w-full max-w-3xl border border-border bg-white p-6 sm:p-10">
        <div className="mb-10 text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            {t("label")}
          </span>
          <h1 className="mt-3 text-3xl font-semibold text-text">{t("title")}</h1>
          <p className="mt-2 text-xs text-muted">{t("updated")}</p>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted">
            {t("intro")}
          </p>
        </div>

        <div className="space-y-8">
          {sectionKeys.map((key, index) => (
            <section key={key}>
              <h2 className="text-lg font-semibold text-text">
                {index + 1}. {t(`sections.${key}.title`)}
              </h2>
              <ul className="mt-3 space-y-2">
                {t.raw(`sections.${key}.items`).map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm leading-relaxed text-muted">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="mt-10 border-t border-border pt-6 text-sm text-muted">
          <p>{t("contact")}</p>
          <Link
            href="/become-a-seller"
            className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary transition hover:opacity-80"
          >
            <FiArrowLeft size={16} />
            {t("back")}
          </Link>
        </div>
      </div>
    </main>
  );
}
