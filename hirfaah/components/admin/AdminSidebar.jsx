"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { FiGrid, FiFolder, FiShoppingBag, FiShoppingCart, FiHome, FiPackage, FiPlusCircle, FiLock, FiStar, FiTrendingUp } from "react-icons/fi";

export default function AdminSidebar() {
  const pathname = usePathname();
  const t = useTranslations("adminDashboard.sidebar");

  const topLinks = [
    { href: "/admin-dashboard", label: t("dashboard"), icon: FiGrid },
    { href: "/admin-dashboard/categories-settings", label: t("categories"), icon: FiFolder },
    { href: "/admin-dashboard/stores-settings", label: t("stores"), icon: FiShoppingBag },
    { href: "/admin-dashboard/orders", label: t("orders"), icon: FiShoppingCart },
    { href: "/admin-dashboard/finance", label: t("finance"), icon: FiTrendingUp },
    { href: "/admin-dashboard/reviews", label: t("reviews"), icon: FiStar },
  ];

  const myStoreLinks = [
    { href: "/admin-dashboard/my-store", label: t("storeSettings"), icon: FiHome },
    { href: "/admin-dashboard/my-store/products", label: t("myProducts"), icon: FiPackage },
    { href: "/admin-dashboard/my-store/products/add", label: t("addProduct"), icon: FiPlusCircle },
  ];

  return (
    <aside className="w-64 shrink-0 border-r border-border bg-white">
      <div className="border-b border-border px-6 py-5">
        <span className="text-lg font-semibold text-text">{t("title")}</span>
      </div>

      <nav className="p-4 space-y-1">
        {topLinks.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || (href !== "/admin-dashboard" && pathname.startsWith(`${href}/`));

          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? "border border-primary bg-primary/10 text-text"
                  : "border border-transparent text-muted hover:border-border hover:text-text"
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}

        {/* My Store group */}
        <div className="pt-3">
          <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-widest text-muted">
            {t("myStore")}
          </p>
          {myStoreLinks.map(({ href, label, icon: Icon }) => {
            const isActive =
              href === "/admin-dashboard/my-store/products/add"
                ? pathname === href
                : href === "/admin-dashboard/my-store/products"
                ? pathname === href || (pathname.startsWith(`${href}/`) && !pathname.includes("/add"))
                : pathname === href;

            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? "border border-primary bg-primary/10 text-text"
                    : "border border-transparent text-muted hover:border-border hover:text-text"
                }`}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </div>

        {/* Settings group */}
        <div className="pt-3">
          <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-widest text-muted">
            {t("settings")}
          </p>
          <Link
            href="/admin-dashboard/settings"
            className={`flex items-center gap-3 px-3 py-2 text-sm font-medium transition ${
              pathname === "/admin-dashboard/settings"
                ? "border border-primary bg-primary/10 text-text"
                : "border border-transparent text-muted hover:border-border hover:text-text"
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
