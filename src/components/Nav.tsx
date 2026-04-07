"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/editor", label: "Editor" },
  { href: "/plantillas", label: "Plantillas" },
  { href: "/historial", label: "Historial" },
] as const;

export function Nav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background/90 backdrop-blur-md">
      <div className="page-container flex flex-wrap items-center justify-between gap-4 !py-3">
        <Link href="/" className="group flex items-center gap-3">
          <span
            className="grid h-9 w-9 place-items-center rounded-md border border-line bg-surface-raised font-mono text-xs font-semibold text-accent shadow-[inset_0_0_0_1px_rgba(45,212,191,0.2)]"
            aria-hidden
          >
            PDF
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg font-extrabold tracking-tight text-foreground">
              PULSO
            </span>
            <span className="mt-1 font-mono text-[0.65rem] font-medium uppercase tracking-[0.28em] text-muted">
              generador
            </span>
          </span>
        </Link>
        <nav
          className="flex flex-wrap gap-0 rounded-md border border-line bg-surface p-0.5"
          aria-label="Principal"
        >
          {links.map(({ href, label }) => {
            const active =
              pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={`rounded px-4 py-2 text-sm font-semibold transition-[color,background,box-shadow] duration-200 ${
                  active
                    ? "bg-accent text-[#041016] shadow-[0_0_24px_-4px_var(--accent-glow)]"
                    : "text-muted hover:bg-accent-soft hover:text-foreground"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
