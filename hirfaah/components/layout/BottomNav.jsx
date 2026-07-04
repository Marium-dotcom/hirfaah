"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiHome, FiShoppingBag, FiGrid, FiShoppingCart } from "react-icons/fi";
import { useCart } from "@/context/CartContext";
import { useTranslations } from "next-intl";

export default function BottomNav() {
  const { cartCount } = useCart();
  const pathname = usePathname();
  const t = useTranslations("nav");

  const ITEMS = [
    { href: "/", label: t("home"), icon: FiHome },
    { href: "/stores", label: t("stores"), icon: FiShoppingBag },
    { href: "/categories", label: t("categories"), icon: FiGrid },
    { href: "/cart", label: t("cart"), icon: FiShoppingCart },
  ];

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-white lg:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-stretch">
        {ITEMS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
              isActive(href) ? "text-primary" : "text-muted hover:text-primary"
            }`}
          >
            <span className="relative">
              <Icon size={20} />
              {href === "/cart" && cartCount > 0 && (
                <span className="absolute -right-2.5 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </span>
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
