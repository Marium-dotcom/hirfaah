"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { FiMenu, FiShoppingCart, FiX } from "react-icons/fi";
import { useCart } from "@/context/CartContext";
import { useTranslations } from "next-intl";
import LocaleSwitcher from "./LocaleSwitcher";

export default function Navbar() {
  const { cartCount } = useCart();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const t = useTranslations("nav");

  const NAV_LINKS = [
    { href: "/", label: t("home") },
    { href: "/stores", label: t("stores") },
    { href: "/categories", label: t("categories") },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        {/* Logo */}
        <Link
          href="/"
          className="text-xl font-bold tracking-tight text-text hover:text-primary transition-colors"
        >
          حِرفة
          <span className="ms-1 text-primary">Hirfaah</span>
        </Link>

        {/* Desktop nav */}
        <nav className="items-center gap-6 md:flex">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`text-sm font-medium transition-colors hover:text-primary ${
                pathname === href ? "text-primary" : "text-muted"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {/* Language toggle */}
          <LocaleSwitcher />

          {/* Cart */}
          <Link
            href="/cart"
            className="relative flex h-10 w-10 items-center justify-center border border-border text-text transition hover:border-primary hover:text-primary"
          >
            <FiShoppingCart size={20} />
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          {/* Auth links — desktop */}
          <div className="hidden items-center gap-2 md:flex">
            <Link
              href="/login"
              className="text-sm font-medium text-muted transition hover:text-primary"
            >
              {t("login")}
            </Link>
            <Link
              href="/register"
              className="border border-primary bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
            >
              {t("register")}
            </Link>
          </div>

          {/* Mobile menu toggle */}
          <button
            className="flex h-10 w-10 items-center justify-center border border-border text-text transition hover:border-primary md:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="border-t border-border bg-white px-4 pb-4 md:hidden">
          <nav className="flex flex-col gap-1 pt-2">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className={`py-2 text-sm font-medium transition-colors hover:text-primary ${
                  pathname === href ? "text-primary" : "text-muted"
                }`}
              >
                {label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2 border-t border-border pt-3">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="flex-1 border border-border py-2 text-center text-sm font-medium text-text transition hover:border-primary"
              >
                {t("login")}
              </Link>
              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="flex-1 border border-primary bg-primary py-2 text-center text-sm font-semibold text-white transition hover:opacity-90"
              >
                {t("register")}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
