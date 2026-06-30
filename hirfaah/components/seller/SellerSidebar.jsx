"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiGrid, FiHome, FiPackage } from "react-icons/fi";

const navItems = [
  { href: "/seller/dashboard", label: "Dashboard", icon: FiGrid },
  { href: "/seller/store", label: "Your Store", icon: FiHome },
  { href: "/seller/products", label: "Products", icon: FiPackage },
];

export default function SellerSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full shrink-0 border-b border-border bg-white sm:w-56 sm:border-b-0 sm:border-r">
      <nav className="flex flex-row sm:flex-col">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;

          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-1 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition sm:flex-none sm:border-b-0 sm:border-l-2 ${
                isActive
                  ? "border-primary bg-primary/10 text-text"
                  : "border-transparent text-muted hover:bg-bg hover:text-text"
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
