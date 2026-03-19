"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/imports", label: "Imports" },
  { href: "/promotions", label: "Promotions" },
  { href: "/workers", label: "Workers" },
  { href: "/shows", label: "Shows" },
  { href: "/matches", label: "Matches" },
  { href: "/titles", label: "Titles" },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full rounded-2xl border bg-card p-3 lg:w-64">
      <div className="mb-3 px-2">
        <h2 className="text-lg font-semibold">TEW IX Helper</h2>
      </div>
      <nav className="flex flex-col gap-1">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-xl px-3 py-2 text-sm ${
                active ? "bg-muted font-medium" : "text-muted-foreground"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}