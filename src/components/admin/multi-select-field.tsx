"use client";

import * as React from "react";
import { Check, Plus, Star, X } from "lucide-react";
import { Command, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Label } from "@/components/ui/label";
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export type MultiSelectOption = { value: string; label: string; hint?: string };

/** Bỏ dấu để gõ "doi ngoai" vẫn tìm được "Đối ngoại" */
const toSearchText = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");

export function MultiSelectField({
  label,
  required,
  isLoading,
  values,
  options,
  onChange,
  onToggle,
  primaryLabel,
  helpText,
  addLabel,
  searchPlaceholder,
  emptyText,
}: {
  label: string;
  required?: boolean;
  /** Danh sách đang tải: chưa có tên để hiện nên không cho thao tác */
  isLoading?: boolean;
  values: string[];
  options: MultiSelectOption[];
  onChange: (values: string[]) => void;
  /** Ghi đè cách thêm/bớt mục khi có quy tắc riêng */
  onToggle?: (value: string, checked: boolean) => void;
  /** Có giá trị thì mục đầu tiên là mục chính (★), bấm mục khác để đổi */
  primaryLabel?: string;
  helpText?: string;
  addLabel: string;
  searchPlaceholder: string;
  emptyText: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

  const optionByValue = React.useMemo(
    () => new Map(options.map((option) => [option.value, option] as const)),
    [options],
  );
  const matchedOptions = React.useMemo(() => {
    const keyword = toSearchText(search.trim());
    if (!keyword) return options;
    return options.filter((option) => toSearchText(`${option.label} ${option.hint ?? ""}`).includes(keyword));
  }, [options, search]);

  const toggle = (value: string, checked: boolean) => {
    if (onToggle) return onToggle(value, checked);
    onChange(checked ? [...values, value] : values.filter((item) => item !== value));
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) setSearch("");
  };

  return (
    <div>
      <Label className="mb-1.5 block">
        {label} {required ? <span className="text-red-600">*</span> : null}
      </Label>
      {isLoading ? (
        <div
          role="status"
          aria-label={`Đang tải ${label.toLowerCase()}`}
          className="flex min-h-11 items-center gap-2 rounded-xl border border-[#063e8e]/15 bg-white px-2.5 py-2"
        >
          <Skeleton className="h-7 w-36 rounded-lg" />
          <Skeleton className="h-7 w-24 rounded-lg" />
        </div>
      ) : (
        <Popover open={open} onOpenChange={handleOpenChange}>
          <PopoverAnchor asChild>
            <div
              className={cn(
                "flex min-h-11 flex-wrap items-center gap-2 rounded-xl border border-[#063e8e]/15 bg-white px-2.5 py-2 transition-colors",
                open && "border-[#063e8e]/50",
              )}
            >
              {values.map((value, index) => {
                const text = optionByValue.get(value)?.label ?? value;
                const isPrimary = Boolean(primaryLabel) && index === 0;
                return (
                  <span
                    key={value}
                    className={cn(
                      "inline-flex max-w-full items-center gap-1 rounded-lg py-1 pl-2.5 pr-1 text-sm",
                      isPrimary ? "bg-[#063e8e] text-white" : "bg-[#063e8e]/10 text-[#063e8e]",
                    )}
                  >
                    {primaryLabel && !isPrimary ? (
                      <button
                        type="button"
                        title={`Đặt làm ${primaryLabel}`}
                        aria-label={`Đặt "${text}" làm ${primaryLabel}`}
                        onClick={() => onChange([value, ...values.filter((item) => item !== value)])}
                        className="min-w-0 truncate hover:underline"
                      >
                        {text}
                      </button>
                    ) : (
                      <span className="flex min-w-0 items-center gap-1.5">
                        {isPrimary ? (
                          <Star className="h-3.5 w-3.5 shrink-0 fill-current" aria-label={primaryLabel} />
                        ) : null}
                        <span className="truncate">{text}</span>
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={`Bỏ "${text}"`}
                      onClick={() => toggle(value, false)}
                      className={cn(
                        "shrink-0 rounded p-0.5",
                        isPrimary ? "hover:bg-white/20" : "hover:bg-[#063e8e]/20",
                      )}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                );
              })}
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium text-[#063e8e] hover:bg-[#063e8e]/5"
                >
                  <Plus className="h-4 w-4" />
                  {addLabel}
                </button>
              </PopoverTrigger>
            </div>
          </PopoverAnchor>
          <PopoverContent
            align="start"
            className="w-[var(--radix-popover-trigger-width)] max-w-[calc(100vw-2rem)] p-0"
          >
            <Command shouldFilter={false}>
              <CommandInput value={search} onValueChange={setSearch} placeholder={searchPlaceholder} />
              <CommandList className="max-h-72 p-1">
                {matchedOptions.map((option) => {
                  const checked = values.includes(option.value);
                  return (
                    <CommandItem
                      key={option.value}
                      value={option.value}
                      onSelect={() => toggle(option.value, !checked)}
                    >
                      <Check className={cn("text-[#063e8e]", checked ? "opacity-100" : "opacity-0")} />
                      <span className={cn("min-w-0 truncate", checked && "font-medium text-[#063e8e]")}>
                        {option.label}
                      </span>
                      {option.hint ? (
                        <span className="ml-auto max-w-[45%] shrink-0 truncate pl-3 font-mono text-xs text-gray-500">
                          {option.hint}
                        </span>
                      ) : null}
                    </CommandItem>
                  );
                })}
                {matchedOptions.length === 0 ? (
                  <p className="px-3 py-6 text-center text-sm text-gray-500">
                    {options.length === 0 ? emptyText : "Không tìm thấy kết quả phù hợp."}
                  </p>
                ) : null}
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      )}
      {helpText ? <p className="mt-1 text-xs text-gray-500">{helpText}</p> : null}
    </div>
  );
}
