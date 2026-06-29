"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiGrid, FiFolder, FiBox, FiShoppingBag } from "react-icons/fi";

const links = [
  { href: "/admin-dashboard", label: "Dashboard", icon: FiGrid },
  {
    href: "/admin-dashboard/categories-settings",
    label: "Categories settings",
    icon: FiFolder,
  },
  // {
  //   href: "/admin-dashboard/products-settings/add",
  //   label: "Products settings",
  //   icon: FiBox,
  // },
  {
    href: "/admin-dashboard/stores-settings",
    label: "Stores settings",
    icon: FiShoppingBag,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0 border-r border-border bg-white">
      <div className="border-b border-border px-6 py-5">
        <span className="text-lg font-semibold text-text">Admin</span>
      </div>

      <nav className="space-y-1 p-4">
        {links.map(({ href, label, icon: Icon }) => {
          const isActive =
            pathname === href || pathname.startsWith(`${href}/`);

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
      </nav>
    </aside>
  );
}
