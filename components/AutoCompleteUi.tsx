"use client";

import { useMemo, useState } from "react";
import { Popover } from "radix-ui";
import { Check, ChevronDown } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface AutoCompleteOption {
  id: number;
  label: string;
  hint?: string;
  swatch?: string;
}

interface AutoCompleteUiProps {
  options: AutoCompleteOption[];
  value: number[];
  onChange: (value: number[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  invalid?: boolean;
  multiple?: boolean;
}

export default function AutoCompleteUi({
  options,
  value,
  onChange,
  placeholder = "انتخاب کنید",
  searchPlaceholder = "جستجو...",
  emptyText = "موردی یافت نشد",
  invalid = false,
  multiple = false,
}: AutoCompleteUiProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selected = useMemo(
    () => options.filter((option) => value.includes(option.id)),
    [options, value],
  );

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return options;

    return options.filter((option) =>
      `${option.label} ${option.hint ?? ""}`
        .toLowerCase()
        .includes(normalized),
    );
  }, [options, query]);

  const selectOption = (option: AutoCompleteOption) => {
    if (multiple) {
      const next = value.includes(option.id)
        ? value.filter((id) => id !== option.id)
        : [...value, option.id];
      onChange(next);
      return;
    }

    onChange([option.id]);
    setOpen(false);
    setQuery("");
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          className={cn(
            "flex h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm outline-none transition hover:bg-rose-50 focus-visible:ring-1 focus-visible:ring-ring",
            invalid && "border-red-500",
          )}
        >
          <span
            className={cn(
              "truncate",
              selected.length === 0 && "text-muted-foreground",
            )}
          >
            {selected.length === 0
              ? placeholder
              : selected.map((option) => option.label).join("، ")}
          </span>
          <ChevronDown className="size-4 shrink-0 opacity-50" />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="start"
          sideOffset={6}
          collisionPadding={8}
          className="z-50 w-[var(--radix-popover-trigger-width)] rounded-xl border bg-popover p-2 shadow-lg"
        >
          <Input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={searchPlaceholder}
            className="mb-2 h-8"
          />

          <div className="max-h-56 overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="px-2 py-4 text-center text-xs text-muted-foreground">
                {emptyText}
              </p>
            ) : (
              filtered.map((option) => {
                const isSelected = value.includes(option.id);

                return (
                  <button
                    type="button"
                    key={option.id}
                    onClick={() => selectOption(option)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-right text-sm transition hover:bg-rose-50",
                      isSelected && "bg-rose-50 font-semibold text-rose-700",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      {option.swatch ? (
                        <span
                          className="size-4 shrink-0 rounded-full border border-black/10"
                          style={{ backgroundColor: option.swatch }}
                        />
                      ) : null}
                      <span className="truncate">{option.label}</span>
                      {option.hint ? (
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {option.hint}
                        </span>
                      ) : null}
                    </span>
                    {isSelected ? (
                      <Check className="size-4 shrink-0 text-rose-600" />
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
