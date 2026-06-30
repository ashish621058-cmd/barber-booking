// components/Button.jsx
import React from "react";

const VARIANTS = {
  primary: "bg-brass text-ink hover:bg-brass-light shadow-brass",
  outline: "border border-brass/60 text-brass hover:bg-brass/10",
  ghost: "text-cream/80 hover:text-cream hover:bg-white/5",
  danger: "bg-maroon text-cream hover:bg-maroon/80",
};

export default function Button({
  variant = "primary",
  className = "",
  disabled = false,
  loading = false,
  children,
  ...props
}) {
  return (
    <button
      disabled={disabled || loading}
      className={`focus-ring inline-flex items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold tracking-wide transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}
