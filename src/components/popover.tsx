import * as RadixPopover from "@radix-ui/react-popover";
import { useCallback, useState, type ReactNode } from "react";
import { IconButton } from "./icon-button";

type PopoverProps = {
  /** Accessible name of the trigger (also its tooltip) and of the panel. */
  label: string;
  /** Icon shown in the trigger button. */
  icon: ReactNode;
  /** Which edge of the trigger the panel lines up with. */
  align?: "start" | "end";
  /** Panel content; a function receives `close` so items can dismiss the popover. */
  children: ReactNode | ((close: () => void) => ReactNode);
};

/** Icon button that toggles a small floating panel (Radix Popover). */
export function Popover({ label, icon, align = "end", children }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <RadixPopover.Root open={open} onOpenChange={setOpen}>
      <RadixPopover.Trigger asChild>
        <IconButton type="button" aria-label={label} tooltipHidden={open} tooltipAlign={align}>
          {icon}
        </IconButton>
      </RadixPopover.Trigger>
      <RadixPopover.Portal>
        <RadixPopover.Content
          align={align}
          sideOffset={8}
          aria-label={label}
          className="z-50 min-w-40 rounded-xl border border-border bg-card p-1 text-card-foreground shadow-lg print:hidden"
        >
          {typeof children === "function" ? children(close) : children}
        </RadixPopover.Content>
      </RadixPopover.Portal>
    </RadixPopover.Root>
  );
}
