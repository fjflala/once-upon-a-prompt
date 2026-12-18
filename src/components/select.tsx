import { useId, type ComponentProps, type ReactNode } from "react";

export type SelectOption = { value: string; label: string };

type SelectProps = Omit<ComponentProps<"select">, "onChange" | "value" | "children"> & {
  label: string;
  value: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  /** Hides the label visually; screen readers still announce it. */
  hideLabel?: boolean;
  /** Decorative element shown before the select (e.g. an icon). */
  icon?: ReactNode;
  /** Classes for the wrapping label. */
  className?: string;
};

export function Select({
  label,
  value,
  options,
  onChange,
  hideLabel = false,
  icon,
  className = "",
  ...rest
}: SelectProps) {
  const id = useId();

  return (
    <label htmlFor={id} className={`flex text-sm text-muted-foreground ${className}`}>
      {icon}
      <span className={hideLabel ? "sr-only" : undefined}>{label}</span>
      <select
        {...rest}
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-full border border-border bg-background text-foreground px-3 pr-4 py-2 focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60 [appearance:base-select]"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
