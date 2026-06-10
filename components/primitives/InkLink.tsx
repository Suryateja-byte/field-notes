import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

type InkLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<typeof Link>, "href" | "children" | "className">;

export function InkLink({ href, children, className = "", ...props }: InkLinkProps) {
  return (
    <Link href={href} className={`ink-link ${className}`.trim()} {...props}>
      {children}
    </Link>
  );
}
