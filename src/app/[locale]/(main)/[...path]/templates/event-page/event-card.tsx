import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { Link } from "@/i18n/navigation";
import FallbackImage from "@/components/shared/fallback-image";
import { cn } from "@/lib/utils";
import { postPath } from "@/lib/utils/route-path";

export type EventCardItem = {
  id: string;
  title: string;
  slug: string;
  image: string;
  category: string;
  location: string;
  /** "YYYY-MM-DD" theo giờ Việt Nam */
  startDay: string;
  endDay: string;
  /** Chỉ hiện khi bài không có ngày diễn ra */
  publishedDay: string;
};

type EventCardProps = {
  item: EventCardItem;
  ended: boolean;
  locale: string;
  actionLabel: string;
};

const formatDay = (day: string) => day.split("-").reverse().join("/");

const formatMonth = (day: string, locale: string) => {
  const [year, month] = day.split("-");
  if (locale !== "en") return `Thg ${Number(month)} ${year}`;
  return new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(day));
};

export default function EventCard({ item, ended, locale, actionLabel }: EventCardProps) {
  const isMultiDay = item.endDay > item.startDay;

  return (
    <article className="h-full">
      <Link
        href={postPath(item.slug)}
        className="group flex h-full flex-col overflow-hidden rounded-[16px] border border-[#dbe4f2] bg-white shadow-[0_8px_24px_rgba(31,59,124,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(31,59,124,0.14)]"
      >
        <div className="relative aspect-[3/2] overflow-hidden bg-[#edf1f5]">
          <FallbackImage
            src={item.image}
            alt={item.title}
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className={cn(
              "object-cover transition duration-500 group-hover:scale-[1.03]",
              ended && "brightness-[0.65] grayscale",
            )}
          />
          {item.category ? (
            <span className="absolute right-3 top-3 max-w-[calc(100%-24px)] truncate rounded-lg bg-white/95 px-2.5 py-1 text-xs font-semibold text-[#20408f]">
              {item.category}
            </span>
          ) : null}
          {item.startDay ? (
            <time
              dateTime={item.startDay}
              className="absolute bottom-3 left-3 rounded-xl bg-white/95 px-3 py-1.5 text-center shadow-sm"
            >
              <span className={cn("block text-xl font-bold leading-6", ended ? "text-[#4b5563]" : "text-[#20408f]")}>
                {item.startDay.slice(8)}
              </span>
              <span className="block text-[11px] font-semibold uppercase text-[#5f6b7d]">
                {formatMonth(item.startDay, locale)}
              </span>
            </time>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-[#111827] transition-colors group-hover:text-[#144c9c]">
            {item.title}
          </h3>
          <div className="mb-4 mt-2 space-y-1.5 text-[13px] text-[#5f6875]">
            {isMultiDay ? (
              <p className="flex items-center gap-1.5">
                <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
                {formatDay(item.startDay)} - {formatDay(item.endDay)}
              </p>
            ) : null}
            {!item.startDay && !item.endDay && item.publishedDay ? (
              <p className="flex items-center gap-1.5">
                <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
                {locale === "en" ? "Posted" : "Đăng ngày"} {formatDay(item.publishedDay)}
              </p>
            ) : null}
            {item.location ? (
              <p className="flex items-center gap-1.5" title={item.location}>
                <MapPin className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.location}</span>
              </p>
            ) : null}
          </div>
          <div className="mt-auto flex items-center justify-between border-t border-[#e5eaf2] pt-3 text-[13px] font-semibold text-[#20408f]">
            {actionLabel}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </div>
        </div>
      </Link>
    </article>
  );
}
