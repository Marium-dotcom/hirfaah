"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiGrid, FiFolder, FiShoppingBag, FiHome, FiPackage, FiPlusCircle } from "react-icons/fi";

const topLinks = [
  { href: "/admin-dashboard", label: "Dashboard", icon: FiGrid },
  { href: "/admin-dashboard/categories-settings", label: "Categories", icon: FiFolder },
  { href: "/admin-dashboard/stores-settings", label: "Stores", icon: FiShoppingBag },
];

const myStoreLinks = [
  { href: "/admin-dashboard/my-store", label: "Store Settings", icon: FiHome },
  { href: "/admin-dashboard/my-store/products", label: "My Products", icon: FiPackage },
  { href: "/admin-dashboard/my-store/products/add", label: "Add Product", icon: FiPlusCircle },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0 border-r border-border bg-white">
      <div className="border-b border-border px-6 py-5">
        <span className="text-lg font-semibold text-text">Admin</span>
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
            My Store
          </p>
          {myStoreLinks.map(({ href, label, icon: Icon }) => {
            const isActive =
              href === "/admin-dashboard/my-store/products/add"
                ? pathname === href
                : href === "/admin-dashboard/my-store/products"
                ? pathname === href || pathname.startsWith(`${href}/`) && !pathname.includes("/add")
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
      </nav>
    </aside>
  );
}
