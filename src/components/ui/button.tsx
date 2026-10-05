import Link from "next/link";
import type { ComponentProps } from "react";
type Appearance = {
  variant?: "primary" | "secondary";
  size?: "default" | "small";
  fullWidth?: boolean;
};
function classes(
  { variant = "primary", size = "default", fullWidth = false }: Appearance,
  extra?: string,
) {
  return [
    "button",
    variant,
    size === "small" ? "small" : "",
    fullWidth ? "full" : "",
    extra,
  ]
    .filter(Boolean)
    .join(" ");
}
export function Button({
  variant,
  size,
  fullWidth,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & Appearance) {
  return (
    <button
      type={type}
      className={classes({ variant, size, fullWidth }, className)}
      {...props}
    />
  );
}
export function ButtonLink({
  variant,
  size,
  fullWidth,
  className,
  ...props
}: ComponentProps<typeof Link> & Appearance) {
  return (
    <Link
      className={classes({ variant, size, fullWidth }, className)}
      {...props}
    />
  );
}
