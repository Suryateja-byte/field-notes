import type { ComponentPropsWithoutRef, ReactNode } from "react";

type PaperCardProps = {
  children: ReactNode;
  className?: string;
} & ComponentPropsWithoutRef<"div">;

export function PaperCard({ children, className = "", ...props }: PaperCardProps) {
  return (
    <div className={`paper-card ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}
