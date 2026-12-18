import { useEffect, useState } from "react";

type RotatingPlaceholderProps = {
  texts: readonly string[];
  /** Rotation pauses (and the text hides) when false. */
  active: boolean;
  intervalMs?: number;
};

/** Placeholder look-alike that fades through several example texts. Purely decorative. */
export function RotatingPlaceholder({ texts, active, intervalMs = 4000 }: RotatingPlaceholderProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active || texts.length < 2) return;
    const id = window.setInterval(() => setIndex((i) => i + 1), intervalMs);
    return () => window.clearInterval(id);
  }, [active, texts.length, intervalMs]);

  if (!active) return null;

  return (
    <span
      key={index % texts.length}
      aria-hidden
      className="pointer-events-none absolute inset-0 animate-fade-in-up text-foreground/50"
    >
      {texts[index % texts.length]}
    </span>
  );
}
