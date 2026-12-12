// components/ui/button.tsx (NEW)
import type { ButtonHTMLAttributes, Ref } from "react";
import { Loader2 } from "lucide-react";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "md" | "lg";
  loading?: boolean;
  fullWidth?: boolean;
  ref?: Ref<HTMLButtonElement>;
};

const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary: "bg-gold text-vault font-heading font-semibold hover:bg-gold-dark",
  secondary: "bg-panel-2 text-ink border border-line hover:border-gold/50",
  ghost: "bg-transparent text-gold hover:bg-panel-2",
  danger: "bg-danger text-white hover:opacity-90",
};

const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
  md: "min-h-12 px-4 text-sm",
  lg: "min-h-14 px-6 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  type = "button",
  disabled,
  className = "",
  children,
  ref,
  ...rest
}: ButtonProps) {
  const classes = [
    "inline-flex items-center justify-center gap-2 rounded-xl transition active:scale-[0.98]",
    "disabled:opacity-50 disabled:pointer-events-none",
    variants[variant],
    sizes[size],
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={classes}
      {...rest}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}