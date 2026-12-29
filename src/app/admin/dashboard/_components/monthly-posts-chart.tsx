import type { DashboardMonthCount } from "@/api/vcci-news/models/dashboardMonthCount";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const monthLabel = (month: string) => Number(month.slice(5));
const fullLabel = (month: string) => `Tháng ${monthLabel(month)}/${month.slice(0, 4)}`;

/** Số bài xuất bản theo tháng; chỉ ghi số trên tháng cao nhất và tháng hiện tại, tháng khác xem khi rê chuột / focus */
export function MonthlyPostsChart({ data }: { data: DashboardMonthCount[] }) {
  const max = Math.max(...data.map((item) => item.count), 1);
  const peakIndex = data.findIndex((item) => item.count === max);

  return (
    <TooltipProvider delayDuration={0}>
      <ul className="flex h-36 gap-0.5" aria-label="Số bài xuất bản theo tháng">
        {data.map((item, index) => {
          const isCurrent = index === data.length - 1;
          return (
            <li key={item.month} className="min-w-0 flex-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label={`${fullLabel(item.month)}: ${item.count} bài`}
                    className="group flex h-full w-full cursor-default flex-col rounded outline-none focus-visible:ring-2 focus-visible:ring-[#063e8e]/30"
                  >
                    <span className="flex min-h-0 w-full flex-1 flex-col items-center justify-end border-b border-[#063e8e]/15 pt-5">
                      <span
                        className="relative w-full max-w-5 rounded-t bg-[#063e8e] transition-opacity group-hover:opacity-75"
                        style={{ height: `${(item.count / max) * 100}%` }}
                      >
                        {isCurrent || index === peakIndex ? (
                          <span className="absolute inset-x-0 bottom-full text-center text-xs font-semibold tabular-nums text-[#163b73]">
                            {item.count}
                          </span>
                        ) : null}
                      </span>
                    </span>
                    <span
                      className={`w-full pt-1.5 text-center text-xs tabular-nums ${isCurrent ? "font-semibold text-[#163b73]" : "text-gray-500"}`}
                    >
                      {monthLabel(item.month)}
                    </span>
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  {fullLabel(item.month)}: {item.count} bài
                </TooltipContent>
              </Tooltip>
            </li>
          );
        })}
      </ul>
    </TooltipProvider>
  );
}
