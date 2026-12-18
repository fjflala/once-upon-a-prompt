import type { SupportedBrowserId } from "../browser-support";

// Simplified, single-colour marks: lucide-react does not ship brand icons.
export function BrowserIcon({ id, className }: { id: SupportedBrowserId; className?: string }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    className,
  } as const;

  if (id === "chrome") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="4" />
        <line x1="21.17" y1="8" x2="12" y2="8" />
        <line x1="3.95" y1="6.06" x2="8.54" y2="14" />
        <line x1="10.88" y1="21.94" x2="15.46" y2="14" />
      </svg>
    );
  }

  // Edge
  return (
    <svg {...common}>
      <path d="M3.5 13.5a8.5 8.5 0 1 1 15.7 4.5c-1.6 2.2-4.6 3-7.2 2.2" />
      <path d="M3.5 13.5c0-3.3 2.6-5.8 5.8-5.8 3.2 0 5.2 2.2 5.2 4.8H7.8" />
      <path d="M12 20.2c-3.4.4-6.2-1.7-6.2-4.4" />
    </svg>
  );
}
