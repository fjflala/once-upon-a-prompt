import * as RadixTooltip from "@radix-ui/react-tooltip";
import { useState, type ReactElement, type ReactNode } from "react";

export type TooltipAlign = "start" | "center" | "end";

type TooltipProps = {
  /** Hint shown on hover and keyboard focus. */
  label: string;
  /** A single element that receives props and ref (it is the trigger). */
  children: ReactElement;
  /** Which edge of the trigger the tooltip lines up with. */
  align?: TooltipAlign;
  /** Suppresses the hint (e.g. while a popover opened by the trigger is showing). */
  hidden?: boolean;
  className?: string;
  /** Extra classes for the hint bubble. */
  bubbleClassName?: string;
};

/** Mount once near the root so every tooltip shares the same open delay. */
export function TooltipProvider({ children }: { children: ReactNode }) {
  return <RadixTooltip.Provider delayDuration={300}>{children}</RadixTooltip.Provider>;
}

export function Tooltip({
  label,
  children,
  align = "center",
  hidden = false,
  className = "",
  bubbleClassName = "",
}: TooltipProps) {
  const [open, setOpen] = useState(false);

  return (
    <RadixTooltip.Root open={open && !hidden} onOpenChange={setOpen}>
      <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
      <RadixTooltip.Portal>
        <RadixTooltip.Content
          side="bottom"
          align={align}
          sideOffset={8}
          className={`z-50 max-w-56 rounded-md bg-foreground px-2 py-1 text-xs text-background shadow print:hidden ${className} ${bubbleClassName}`}
        >
          {label}
        </RadixTooltip.Content>
      </RadixTooltip.Portal>
    </RadixTooltip.Root>
  );
}
