import { getApiV10Post } from "@/api/vcci-news/endpoints/post";
import { postLanguageFilter } from "@/lib/i18n/localize";

const SU_KIEN_PAGE_ID = "b85f6710-bcbc-4c0b-8b3a-09fff0e5e51a";
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const DATE_PATTERN = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

type EventListing = {
  /** Lấy bài từ trang khác thay vì bài gắn vào chính trang này */
  sourcePageId?: string;
  pastOnly?: boolean;
};

/** Trang danh sách lọc theo ngày diễn ra (posts.started_at) */
export const EVENT_LISTINGS: Record<string, EventListing> = {
  "/su-kien-da-ket-thuc": { sourcePageId: SU_KIEN_PAGE_ID, pastOnly: true },
};

/** Ngày theo giờ Việt Nam, "YYYY-MM-DD" */
export const toVnDate = (value: string | number | Date) =>
  new Date(new Date(value).getTime() + VN_OFFSET_MS).toISOString().slice(0, 10);

export const shiftMonth = (month: string, delta: number) => {
  const [year, index] = month.split("-").map(Number);
  return new Date(Date.UTC(year, index - 1 + delta, 1)).toISOString().slice(0, 7);
};

const startOf = (date: string) => `${date}T00:00:00+07:00`;
export const readCalendarParams = (rawMonth: string, rawDate: string) => {
  const date = DATE_PATTERN.test(rawDate) && !Number.isNaN(Date.parse(rawDate)) ? rawDate : "";
  const month = date ? date.slice(0, 7) : MONTH_PATTERN.test(rawMonth) ? rawMonth : "";
  return { date, month };
};

export const buildEventFilters = (listing: EventListing | undefined) =>
  listing?.pastOnly ? [`started_at<${startOf(toVnDate(Date.now()))}`] : [];

type EventDays = { started_at?: string | null; event_dates?: string[] | null };

/** Các ngày diễn ra "YYYY-MM-DD": ngày cụ thể đã chọn trong admin, không chọn thì là ngày bắt đầu (khớp filter event_day của BE) */
export const eventDays = ({ started_at, event_dates }: EventDays): string[] => {
  if (Array.isArray(event_dates) && event_dates.length) return event_dates.map((value) => value.slice(0, 10)).sort();
  return started_at ? [toVnDate(started_at)] : [];
};

/** Số sự kiện của từng ngày trong tháng, khoá là "YYYY-MM-DD" */
export const fetchMonthCounts = async (pageId: string, month: string, locale: string) => {
  const response = await getApiV10Post({
    page: 1,
    pageSize: 200,
    sortField: "started_at",
    sortOrder: "asc",
    priorityFeatured: false,
    filters: [
      `page_config.id==${pageId}`,
      `event_day==${month}`,
      "is_hidden==false",
      "is_active==true",
      postLanguageFilter(locale),
    ].join(","),
  }).catch(() => null);

  const counts = new Map<string, number>();
  for (const row of (response?.responseData?.rows ?? []) as EventDays[]) {
    for (const day of new Set(eventDays(row))) counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  return counts;
};
