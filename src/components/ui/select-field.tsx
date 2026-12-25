"use client";

import { Check, ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import {
  Select,
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectList,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type SelectOption<Value extends string = string> = {
  value: Value;
  label: string;
};

type SelectFieldProps<Value extends string = string> = {
  options: ReadonlyArray<SelectOption<Value>>;
  value: Value;
  onValueChange: (value: Value) => void;
  variant?: "field" | "filter";
  className?: string;
  contentClassName?: string;
  itemClassName?: string;
  iconClassName?: string;
  leadingIcon?: ReactNode;
  id?: string;
  name?: string;
  disabled?: boolean;
  "aria-label"?: string;
  onBlur?: () => void;
};

export function SelectField<Value extends string = string>({
  options,
  value,
  onValueChange,
  variant = "field",
  className,
  contentClassName,
  itemClassName,
  iconClassName,
  leadingIcon,
  id,
  name,
  disabled,
  "aria-label": ariaLabel,
  onBlur,
}: SelectFieldProps<Value>) {
  return (
    <Select
      items={options}
      value={value}
      disabled={disabled}
      name={name}
      id={id}
      onValueChange={(nextValue) => onValueChange((nextValue ?? "") as Value)}
    >
      <SelectTrigger
        aria-label={ariaLabel}
        disabled={disabled}
        onBlur={onBlur}
        className={cn(
          variant === "filter"
            ? "relative h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-[popup-open]:border-ring data-[popup-open]:ring-3 data-[popup-open]:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80"
            : "relative h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-0 text-sm text-slate-700 transition-all focus:outline-none focus:ring-0 focus-visible:border-transparent focus-visible:ring-0 data-[popup-open]:border-emerald-500/60 data-[popup-open]:ring-2 data-[popup-open]:ring-emerald-500/60 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300",
          leadingIcon && (variant === "filter" ? "pl-8" : "pl-10"),
          className,
        )}
      >
        {leadingIcon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-600 dark:text-slate-300">
            {leadingIcon}
          </span>
        )}
        <SelectValue
          className={
            variant === "filter"
              ? "text-foreground text-[1.05rem]"
              : "text-slate-700 dark:text-slate-300 text-[1.05rem]"
          }
        />
        <SelectIcon className="transition-transform data-[popup-open]:rotate-180">
          <ChevronDown
            className={cn(
              variant === "filter"
                ? "size-4 text-muted-foreground"
                : "size-5 text-slate-600 dark:text-slate-300",
              iconClassName,
            )}
          />
        </SelectIcon>
      </SelectTrigger>
      <SelectContent
        alignItemWithTrigger={false}
        sideOffset={6}
        collisionPadding={{ top: 80, right: 12, bottom: 12, left: 12 }}
        className={cn(
          "w-(--anchor-width) rounded-xl border border-slate-200/80 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900",
          contentClassName,
        )}
      >
        <SelectList className="gap-0.5">
          {options.map((option) => (
            <SelectItem
              key={option.value || "all"}
              value={option.value}
              className={cn(
                "rounded-lg py-2 pl-3 pr-8 text-sm text-slate-700 data-[highlighted]:bg-emerald-50 data-[highlighted]:text-emerald-700 data-[selected]:font-semibold dark:text-slate-200 dark:data-[highlighted]:bg-emerald-950/70 dark:data-[highlighted]:text-emerald-300",
                itemClassName,
              )}
            >
              <SelectItemText className="text-[1rem]">
                {option.label}
              </SelectItemText>
              <SelectItemIndicator className="right-2 text-emerald-600 dark:text-emerald-400">
                <Check className="size-4" />
              </SelectItemIndicator>
            </SelectItem>
          ))}
        </SelectList>
      </SelectContent>
    </Select>
  );
}

export default SelectField;
