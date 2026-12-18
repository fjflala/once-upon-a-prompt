import { Loader2 } from "lucide-react";
import type { ComponentProps } from "react";

type ButtonProps = ComponentProps<"button"> & { isLoading?: boolean };

export function Button({ children, isLoading = false, disabled, className = "", ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      className={`px-4 py-2 border rounded-full hover:bg-accent-foreground transition flex items-center gap-2 disabled:opacity-60 disabled:pointer-events-none shadow ${className}`}
    >
      {isLoading && <Loader2 className="size-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}
