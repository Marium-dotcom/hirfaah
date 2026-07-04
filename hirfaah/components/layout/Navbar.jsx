"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { FiShoppingCart } from "react-icons/fi";
import { useCart } from "@/context/CartContext";
import { useTranslations } from "next-intl";
import { logoutUser } from "@/lib/api/auth";
import LocaleSwitcher from "./LocaleSwitcher";

export default function Navbar() {
  const { cartCount } = useCart();
  const pathname = usePathname();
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

        <nav className=" max-sm:hidden sm:hidden lg:flex  flex-1 items-center justify-center gap-4">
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
      {user ? (
            <>
              <span className=" lg:flex  text-sm font-medium text-text mr-5 ">
                {t("hello", { name: user.name })}
              </span>
              <button
                onClick={logout}
                className="text-sm font-medium text-muted transition hover:text-primary mr-5"
              >
                {t("logout")}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm  px-4 py-2 font-medium text-muted transition hover:text-primary"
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
        <div className="flex items-center gap-2">
          <LocaleSwitcher />

          <Link
            href="/cart"
            className="relative max-sm:hidden sm:hidden  h-10 w-10 items-center justify-center border border-border text-text transition hover:border-primary hover:text-primary lg:flex"
          >
            <FiShoppingCart size={20} />
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

    
        </div>
      </div>
    </header>
  );
}
