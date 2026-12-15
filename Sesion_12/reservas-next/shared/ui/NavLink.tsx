"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface NavLinkProps {
  href: string;
  children: ReactNode;
}

/** Enlace del menú: marca con aria-current la página en la que se está. */
export function NavLink({ href, children }: NavLinkProps) {
  const pathname = usePathname();
  const current = pathname === href;

  return (
    <Link href={href} className="menu__enlace" aria-current={current ? "page" : undefined}>
      {children}
    </Link>
  );
}
