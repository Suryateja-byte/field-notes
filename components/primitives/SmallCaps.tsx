import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";

type SmallCapsProps<T extends ElementType> = {
  as?: T;
  children: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children" | "className">;

export function SmallCaps<T extends ElementType = "span">({
  as,
  children,
  className = "",
  ...props
}: SmallCapsProps<T>) {
  const Component = as ?? "span";

  return (
    <Component className={`small-caps ${className}`.trim()} {...props}>
      {children}
    </Component>
  );
}
