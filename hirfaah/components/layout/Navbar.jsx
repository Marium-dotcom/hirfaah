"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { FiMenu, FiShoppingCart, FiX } from "react-icons/fi";
import { useCart } from "@/context/CartContext";
import { useTranslations } from "next-intl";
import { logoutUser } from "@/lib/api/auth";
import LocaleSwitcher from "./LocaleSwitcher";

export default function Navbar() {
  const { cartCount } = useCart();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const t = useTranslations("nav");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) setUser(JSON.parse(stored));
    } catch {}
  }, []);

  const logout = async () => {
    try {
      await logoutUser();
    } catch {}
    setUser(null);
    setMenuOpen(false);
  };

  const NAV_LINKS = [
    { href: "/", label: t("home") },
    { href: "/stores", label: t("stores") },
    { href: "/categories", label: t("categories") },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link
          href="/"
          className="text-xl font-bold tracking-tight text-text transition-colors hover:text-primary"
        >
          حِرفة
          <span className="ms-1 text-primary">Hirfaah</span>
        </Link>
{/* 
        <nav className=" hidden  md:items-center gap-6 md:flex">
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
        </nav> */}

        <div className="flex items-center gap-2">
          <LocaleSwitcher />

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

          <div className="hidden items-center gap-2 lg:flex">
            {user ? (
              <>
                <span className="text-sm font-medium text-text">
                  {t("hello", { name: user.name })}
                </span>
                <button
                  onClick={logout}
                  className="text-sm font-medium text-muted transition hover:text-primary"
                >
                  {t("logout")}
                </button>
              </>
            ) : (
              <>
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
              </>
            )}
          </div>

          <button
            className="flex h-10 w-10 items-center justify-center border border-border text-text transition hover:border-primary lg:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-border bg-white px-4 pb-4 ">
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

            <div className="mt-2 border-t border-border pt-3">
              {user ? (
                <div className="flex flex-col gap-2">
                  <p className="text-sm font-medium text-text">
                    {t("hello", { name: user.name })}
                  </p>
                  <button
                    onClick={logout}
                    className="w-full border border-border py-2 text-center text-sm font-medium text-text transition hover:border-primary hover:text-primary"
                  >
                    {t("logout")}
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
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
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}