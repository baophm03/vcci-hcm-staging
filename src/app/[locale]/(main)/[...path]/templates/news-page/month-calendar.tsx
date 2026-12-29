import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { shiftMonth, toVnDate } from "./event-listing";

type MonthCalendarProps = {
  pathname: string;
  /** "YYYY-MM" */
  month: string;
  selectedDate: string;
  counts: Map<string, number>;
  locale: string;
  className?: string;
};

export default function MonthCalendar({ pathname, month, selectedDate, counts, locale, className }: MonthCalendarProps) {
  const isEnglish = locale === "en";
  const [year, monthNumber] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const leadingBlanks = (new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay() + 6) % 7;
  const today = toVnDate(new Date());
  const weekdays = isEnglish ? ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] : ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
  const label = isEnglish
    ? new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${month}-01T00:00:00Z`))
    : `Tháng ${monthNumber}/${year}`;

  const renderStep = (delta: number, text: string, icon: React.ReactNode) => (
    <Link
      href={{ pathname, query: { month: shiftMonth(month, delta) } }}
      scroll={false}
      aria-label={text}
      className="flex size-9 items-center justify-center rounded-full text-[#14519f] transition hover:bg-[#eef3ff]"
    >
      {icon}
    </Link>
  );

  return (
    <section
      aria-label={isEnglish ? "Event calendar" : "Lịch theo tháng"}
      className={cn("rounded-[22px] border border-[#edf1f5] bg-white p-5 shadow-[0_14px_34px_rgba(17,24,39,0.05)]", className)}
    >
      <div className="flex items-center justify-between">
        {renderStep(-1, isEnglish ? "Previous month" : "Tháng trước", <ChevronLeft className="size-5" />)}
        <Link href={{ pathname, query: { month } }} scroll={false} className="text-base font-bold text-[#111827] hover:text-[#14519f]">
          {label}
        </Link>
        {renderStep(1, isEnglish ? "Next month" : "Tháng sau", <ChevronRight className="size-5" />)}
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-sm">
        {weekdays.map((weekday) => (
          <span key={weekday} className="py-1 text-xs font-semibold text-[#6b7280]">
            {weekday}
          </span>
        ))}
        {Array.from({ length: leadingBlanks }, (_, index) => (
          <span key={`blank-${index}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, index) => {
          const date = `${month}-${String(index + 1).padStart(2, "0")}`;
          const count = counts.get(date) ?? 0;
          const base = "flex aspect-square items-center justify-center rounded-lg";
          const todayStyle = date === today ? "ring-1 ring-[#f5a400]" : "";

          if (!count) {
            return (
              <span key={date} className={cn(base, "text-[#6b7280]", todayStyle)}>
                {index + 1}
              </span>
            );
          }
          return (
            <Link
              key={date}
              href={{ pathname, query: { date } }}
              scroll={false}
              title={isEnglish ? `${count} programme(s)` : `${count} chương trình`}
              aria-current={date === selectedDate ? "date" : undefined}
              className={cn(
                base,
                "font-bold transition",
                date === selectedDate ? "bg-[#14519f] text-white" : "bg-[#eaf0ff] text-[#14519f] hover:bg-[#d5e1ff]",
                todayStyle,
              )}
            >
              {index + 1}
            </Link>
          );
        })}
      </div>

      {selectedDate ? (
        <Link href={{ pathname, query: {} }} scroll={false} className="mt-4 block text-center text-sm font-semibold text-[#14519f] hover:underline">
          {isEnglish ? "Show all" : "Xem tất cả"}
        </Link>
      ) : null}
    </section>
  );
}
