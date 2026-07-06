"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { FiGrid, FiHome, FiPackage, FiLock, FiShoppingBag } from "react-icons/fi";

const navItems = [
  { href: "/seller/dashboard", labelKey: "dashboard", icon: FiGrid },
  { href: "/seller/store", labelKey: "store", icon: FiHome },
  { href: "/seller/products", labelKey: "products", icon: FiPackage },
  { href: "/seller/orders", labelKey: "orders", icon: FiShoppingBag },
];

export default function SellerSidebar() {
  const pathname = usePathname();
  const t = useTranslations("sellerDashboard.nav");

  const isSettingsActive = pathname === "/seller/settings";

  return (
    <aside className="w-56 shrink-0 border-r border-border bg-white">
      <nav className="flex flex-col">
        {navItems.map(({ href, labelKey, icon: Icon }) => {
          const isActive = pathname === href;

          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2 border-l-2 px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? "border-primary bg-primary/10 text-text"
                  : "border-transparent text-muted hover:bg-bg hover:text-text"
              }`}
            >
              <Icon size={18} />
              {t(labelKey)}
            </Link>
          );
        })}

        <div className="mt-auto border-t border-border pt-2">
          <p className="px-4 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-widest text-muted">
            {t("settings")}
          </p>
          <Link
            href="/seller/settings"
            className={`flex items-center gap-2 border-l-2 px-4 py-3 text-sm font-medium transition ${
              isSettingsActive
                ? "border-primary bg-primary/10 text-text"
                : "border-transparent text-muted hover:bg-bg hover:text-text"
            }`}
          >
            <FiLock size={18} />
            {t("changePassword")}
          </Link>
        </div>
      </nav>
    </aside>
  );
}
