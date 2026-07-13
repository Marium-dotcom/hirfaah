"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiShoppingCart } from "react-icons/fi";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useTranslations } from "next-intl";
import LocaleSwitcher from "./LocaleSwitcher";
import SearchBar from "./SearchBar";
import NotificationsBell from "./NotificationsBell";

export default function Navbar() {
  const { cartCount } = useCart();
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const t = useTranslations("nav");

  const NAV_LINKS = [
    // { href: "/", label: t("home") },
    // { href: "/stores", label: t("stores") },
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

        <SearchBar className=" max-sm:hidden sm:hidden md:block  lg:w-[550px] px-1 me-4 rounded-2xl" />
      {user ? (
            <div className="group relative mr-5 lg:flex">
              <span className="cursor-pointer text-sm font-medium text-text">
                {t("hello", { name: user.name })}
              </span>
              <div className="invisible absolute inset-e-0 top-full z-50 min-w-40 border border-border bg-white opacity-0 shadow-md transition group-hover:visible group-hover:opacity-100">
                <button
                  onClick={logout}
                  className="w-full px-4 py-2 text-start text-sm font-medium text-muted transition hover:text-primary"
                >
                  {t("logout")}
                </button>
              </div>
            </div>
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
                className="border border-primary bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 mr-2"
              >
                {t("register")}
              </Link>
            </>
          )}
        <div className="flex items-center gap-2">
          <LocaleSwitcher />

          {user && <NotificationsBell />}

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
              <SearchBar className=" mb-5 mx-auto md:hidden w-96 xl:w-64 me-4" />

    </header>
  );
}
