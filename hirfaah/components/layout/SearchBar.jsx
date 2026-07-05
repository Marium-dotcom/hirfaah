"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FiSearch } from "react-icons/fi";
import { useTranslations } from "next-intl";

export default function SearchBar({ className = "", autoFocus = false, onSearch }) {
  const router = useRouter();
  const t = useTranslations("nav");
  const [term, setTerm] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const query = term.trim();
    if (!query) return;
    router.push(`/search?q=${encodeURIComponent(query)}`);
    onSearch?.();
  };

  return (
    <form onSubmit={submit} role="search" className={`relative ${className}`}>
      <input
        type="search"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder={t("searchPlaceholder")}
        autoFocus={autoFocus}
        className="h-10 w-full rounded-3xl border-2 border-primary bg-white ps-4 pe-10 text-sm text-text outline-none transition placeholder:text-muted focus:border-primary"
      />
      <button
        type="submit"
        aria-label={t("search")}
        className="absolute inset-y-0 end-0 flex w-10 items-center justify-center  transition text-primary mx-2"
      >
        <FiSearch size={18} />
      </button>
    </form>
  );
}
