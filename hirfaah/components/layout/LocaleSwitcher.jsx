"use client";

import { useLocale } from "next-intl";

export default function LocaleSwitcher() {
  const locale = useLocale();

  const toggle = () => {
    const next = locale === "en" ? "ar" : "en";
    document.cookie = `locale=${next};path=/;max-age=31536000`;
    window.location.reload();
  };

  return (
    <button
      onClick={toggle}
      className="flex h-10 items-center border border-border px-3 text-sm font-medium text-muted transition hover:border-primary hover:text-primary"
    >
      {locale === "en" ? "عربي" : "English"}
    </button>
  );
}
