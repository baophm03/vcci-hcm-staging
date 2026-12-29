"use client";

import * as React from "react";
import dayjs from "dayjs";
import { AlertCircle, Calendar as CalendarIcon, Check, ChevronDown, ChevronsUpDown, Plus, X } from "lucide-react";
import { useGetApiV10EventAddress } from "@/api/vcci-news/endpoints/event-address";
import type { AdminNewsFormValues } from "@/api/vcci-news/types/post";
import { DateTimePicker } from "@/components/shared/date-time-picker";
import { PermissionGate } from "@/components/shared/permission-gate";
import { Checkbox } from "@/components/ui/checkbox";
import { Command, CommandItem, CommandList } from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { EVENT_PAGES, isEventPagePath } from "@/lib/utils/event-pages";
import { EventAddressManagerDialog } from "./event-address-manager-dialog";
import { EventDatesDatePicker } from "./event-dates-date-picker";

type FieldChange = <K extends keyof AdminNewsFormValues>(key: K, value: AdminNewsFormValues[K]) => void;

const TWO_COLUMNS = "grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-1 min-[87.5rem]:grid-cols-2";

const hasEventInfo = (form: AdminNewsFormValues) =>
  Boolean(
    form.started_at ||
      form.ended_at ||
      form.registration_deadline ||
      form.location.trim() ||
      form.participation_fee.trim() ||
      form.event_dates?.length,
  );

function EventDateField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <Label className="block">{label}</Label>
        {value ? (
          <button
            type="button"
            aria-label={`Xóa ${label.toLowerCase()}`}
            onClick={() => onChange("")}
            className="text-xs font-medium text-gray-500 hover:text-red-600 hover:underline"
          >
            Xóa
          </button>
        ) : null}
      </div>
      <DateTimePicker value={value} onChange={onChange} />
    </div>
  );
}

function LocationField({
  value,
  onFieldChange,
}: {
  value: string;
  onFieldChange: FieldChange;
}) {
  const [isManagerOpen, setIsManagerOpen] = React.useState(false);
  const [isSuggestOpen, setIsSuggestOpen] = React.useState(false);
  const addressesQuery = useGetApiV10EventAddress({
    page: 1,
    pageSize: 100,
    sortField: "information",
    sortOrder: "asc",
  });

  const matchingOptions = React.useMemo(() => {
    const current = value.trim();
    const options = new Set(
      (addressesQuery.data?.responseData?.rows ?? [])
        .map((row) => String((row as Record<string, unknown>)?.information ?? "").trim())
        .filter(Boolean),
    );
    const values = current && !options.has(current) ? [current, ...options] : [...options];
    return values.filter((option) => option.toLowerCase().includes(current.toLowerCase()));
  }, [addressesQuery.data, value]);

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <Label className="block">Địa điểm</Label>
        <PermissionGate module="EVENT_ADDRESSES" action="CREATE">
          <button
            type="button"
            onClick={() => setIsManagerOpen(true)}
            className="flex items-center gap-1 text-xs font-medium text-[#063e8e] hover:underline"
          >
            <Plus className="h-3.5 w-3.5" />
            Tạo địa điểm mới
          </button>
        </PermissionGate>
      </div>
      <Popover
        open={isSuggestOpen}
        onOpenChange={setIsSuggestOpen}
      >
        <PopoverAnchor asChild>
          <div className="relative">
            <Input
              value={value}
              onChange={(event) => {
                onFieldChange("location", event.target.value);
                setIsSuggestOpen(true);
              }}
              onFocus={() => setIsSuggestOpen(true)}
              placeholder="Nhập hoặc chọn địa điểm"
              autoComplete="off"
            />
            <ChevronsUpDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          </div>
        </PopoverAnchor>
        <PopoverContent
          align="start"
          onOpenAutoFocus={(event) => event.preventDefault()}
          className="w-[var(--radix-popover-trigger-width)] min-w-[var(--radix-popover-trigger-width)] p-0"
        >
          <Command>
            <CommandList className="max-h-60">
              {matchingOptions.length === 0 ? (
                <div className="px-3 py-2 text-sm text-gray-500">
                  {addressesQuery.isLoading ? "Đang tải gợi ý..." : "Không có gợi ý — địa điểm sẽ dùng như đã nhập"}
                </div>
              ) : (
                matchingOptions.map((option) => (
                  <CommandItem
                    key={option}
                    value={option}
                    onSelect={() => {
                      onFieldChange("location", option);
                      setIsSuggestOpen(false);
                    }}
                    className="gap-2 px-3 py-2 text-gray-700 data-[selected=true]:bg-[#063e8e]/10 data-[selected=true]:text-[#063e8e]"
                  >
                    <Check
                      className={`h-4 w-4 shrink-0 text-[#063e8e] ${value === option ? "opacity-100" : "opacity-0"
                        }`}
                    />
                    <span className="truncate">{option}</span>
                  </CommandItem>
                ))
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <EventAddressManagerDialog open={isManagerOpen} onOpenChange={setIsManagerOpen} />
    </div>
  );
}

/** Khối sự kiện/đào tạo: tự mở khi bài gắn trang dạng sự kiện hoặc đã có dữ liệu, còn lại thu gọn một dòng */
export function EventInfoSection({
  form,
  pagePaths,
  onFieldChange,
}: {
  form: AdminNewsFormValues;
  pagePaths: string[];
  onFieldChange: FieldChange;
}) {
  const contentId = React.useId();
  const eventPaths = pagePaths.filter(isEventPagePath);
  const isEventPost = eventPaths.length > 0;
  const hasInfo = hasEventInfo(form);
  const eventDates = form.event_dates ?? [];

  const [isOpen, setIsOpen] = React.useState(isEventPost || hasInfo);
  const [previous, setPrevious] = React.useState({ isEventPost, hasInfo });
  const [wantsEventDates, setWantsEventDates] = React.useState(false);
  const usesEventDates = wantsEventDates || eventDates.length > 0;

  // Đổi trang hoặc vừa nạp dữ liệu/bản nháp thì mở; bỏ trang sự kiện mà chưa nhập gì thì thu lại
  if (previous.isEventPost !== isEventPost || previous.hasInfo !== hasInfo) {
    setPrevious({ isEventPost, hasInfo });
    if ((isEventPost && !previous.isEventPost) || (hasInfo && !previous.hasInfo)) setIsOpen(true);
    else if (!isEventPost && previous.isEventPost && !hasInfo) setIsOpen(false);
  }

  // Trang nhận cả bài không có ngày (tuyển chọn chuyên gia) thì không cần nhắc
  const isMissingStart = !form.started_at && eventPaths.some((path) => !EVENT_PAGES[path].undated);
  const summary = hasInfo
    ? "Đã có thông tin"
    : isEventPost
      ? "Chưa nhập thông tin"
      : "Không bắt buộc với bài này";

  return (
    <div className="rounded-2xl border border-[#063e8e]/15 bg-white shadow-sm">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => setIsOpen((current) => !current)}
        className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl px-6 py-4 text-left"
      >
        <span className="text-base font-semibold text-[#163b73]">Thông tin sự kiện/đào tạo</span>
        {!isOpen ? <span className="text-sm text-gray-500">{summary}</span> : null}
        <span className="ml-auto flex items-center gap-1 text-sm font-medium text-[#063e8e]">
          {isOpen ? "Thu gọn" : "Mở"}
          <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} />
        </span>
      </button>

      {isMissingStart ? (
        <p className="mx-6 mb-4 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          Chưa có ngày bắt đầu nên bài sẽ không hiện trên lịch và khối sự kiện/đào tạo ở trang chủ.
        </p>
      ) : null}

      {isOpen ? (
        <div id={contentId} className="space-y-4 px-6 pb-6">
          <div className={TWO_COLUMNS}>
            <EventDateField
              label="Ngày bắt đầu"
              value={form.started_at}
              onChange={(value) => onFieldChange("started_at", value)}
            />
            <EventDateField
              label="Ngày kết thúc"
              value={form.ended_at}
              onChange={(value) => onFieldChange("ended_at", value)}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Checkbox
                id="use-event-dates"
                checked={usesEventDates}
                onCheckedChange={(checked) => {
                  setWantsEventDates(checked === true);
                  if (!checked) onFieldChange("event_dates", []);
                }}
              />
              <Label htmlFor="use-event-dates" className="cursor-pointer">
                Chỉ diễn ra vào một số ngày trong khoảng này
              </Label>
            </div>
            {usesEventDates ? (
              <div className="space-y-2 pl-6">
                <p className="text-xs text-gray-500">Lịch chỉ đánh dấu những ngày bạn chọn dưới đây.</p>
                <div className="flex flex-wrap items-center gap-2">
                  {eventDates.map((date) => (
                    <span
                      key={date}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#063e8e]/10 py-1 pl-2.5 pr-1 text-sm text-[#063e8e]"
                    >
                      <CalendarIcon className="h-3.5 w-3.5" />
                      {dayjs(date).format("DD/MM/YYYY")}
                      <button
                        type="button"
                        aria-label={`Bỏ ngày ${dayjs(date).format("DD/MM/YYYY")}`}
                        onClick={() => {
                          setWantsEventDates(true);
                          onFieldChange("event_dates", eventDates.filter((item) => item !== date));
                        }}
                        className="rounded p-0.5 hover:bg-[#063e8e]/20"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                  <EventDatesDatePicker
                    value={eventDates}
                    onChange={(dates) => {
                      setWantsEventDates(true);
                      onFieldChange("event_dates", dates);
                    }}
                  />
                </div>
              </div>
            ) : null}
          </div>

          <LocationField value={form.location} onFieldChange={onFieldChange} />

          <div className={TWO_COLUMNS}>
            <EventDateField
              label="Hạn đăng ký"
              value={form.registration_deadline}
              onChange={(value) => onFieldChange("registration_deadline", value)}
            />
            <div>
              <Label className="mb-1.5 block">Phí tham dự</Label>
              <Input
                value={form.participation_fee}
                onChange={(event) => onFieldChange("participation_fee", event.target.value)}
                placeholder="Ví dụ: Miễn phí hoặc 500.000 VNĐ"
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
