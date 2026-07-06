import Link from "next/link";
import { FiCheck, FiX } from "react-icons/fi";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  return { title: "Payment - Hirfaah" };
}

export default async function PaymentResultPage({ searchParams }) {
  const { success } = await searchParams;
  const isSuccess = success === "true";
  const t = await getTranslations("checkout.paymentResult");

  return (
    <main className="min-h-screen bg-bg">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-20 text-center">
        <div
          className={`flex h-20 w-20 items-center justify-center rounded-full ${
            isSuccess ? "bg-primary/10" : "bg-red-50"
          }`}
        >
          {isSuccess ? (
            <FiCheck size={36} className="text-primary" />
          ) : (
            <FiX size={36} className="text-red-500" />
          )}
        </div>

        <div>
          <h1 className="text-2xl font-semibold text-text">
            {isSuccess ? t("successTitle") : t("failTitle")}
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
            {isSuccess ? t("successMessage") : t("failMessage")}
          </p>
        </div>

        {isSuccess ? (
          <Link
            href="/"
            className="border border-primary bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            {t("backHome")}
          </Link>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              href="/checkout"
              className="border border-primary bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              {t("tryAgain")}
            </Link>
            <Link
              href="/"
              className="border border-border bg-white px-6 py-3 text-sm font-semibold text-text transition hover:border-primary"
            >
              {t("backHome")}
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
