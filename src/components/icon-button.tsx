import { Loader2 } from "lucide-react";
import type { ComponentProps } from "react";
import { Tooltip, type TooltipAlign } from "./tooltip";

type IconButtonProps = ComponentProps<"button"> & {
  isLoading?: boolean;
  tooltipAlign?: TooltipAlign;
  /** Suppresses the tooltip. */
  tooltipHidden?: boolean;
};

/** Round icon-only button. Its `aria-label` is also shown as a tooltip. */
export function IconButton({
  children,
  isLoading = false,
  disabled,
  tooltipAlign,
  tooltipHidden,
  className = "",
  ...rest
}: IconButtonProps) {
  const label = rest["aria-label"];
  const button = (
    <button
      className={`rounded-full shadow hover:bg-foreground/10 size-10 border flex items-center justify-center disabled:opacity-60 disabled:pointer-events-none ${className}`}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      {...rest}
    >
      {isLoading ? <Loader2 className="size-4 animate-spin" /> : children}
    </button>
  );

  if (!label) return button;
  return (
    <Tooltip label={label} align={tooltipAlign} hidden={tooltipHidden}>
      {button}
    </Tooltip>
  );
}
