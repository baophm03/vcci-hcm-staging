import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, MoreHorizontal } from "lucide-react";
import { Button } from "@components/ui/button";
import { Link } from "@/i18n/navigation";
import { getDisplayedPages } from "@/lib/utils/pagination";

type LinkPaginationProps = {
  page: number;
  pageCount: number;
  pathname: string;
  query?: Record<string, string | undefined>;
  /** Tên query param của số trang, đổi khi một trang có nhiều danh sách phân trang */
  pageParam?: string;
  neighborPageCount?: number;
  jumpedPageCount?: number;
  scroll?: boolean;
};

/**
 * Phân trang bằng link thật (`<a href="?page=n">`) cho trang public: Server Component, crawler đi theo được.
 * Admin / màn hình client dùng `Pagination` (`@/components/base/pagination`).
 */
export function LinkPagination({
  page,
  pageCount,
  pathname,
  query = {},
  pageParam = "page",
  neighborPageCount = 1,
  jumpedPageCount = 5,
  scroll = false,
}: LinkPaginationProps) {
  if (pageCount <= 1) return null;

  const buildHref = (targetPage: number) => {
    const nextQuery: Record<string, string> = {};
    Object.entries(query).forEach(([key, value]) => {
      if (key !== pageParam && value?.trim()) nextQuery[key] = value.trim();
    });
    if (targetPage > 1) nextQuery[pageParam] = String(targetPage);
    return { pathname, query: nextQuery };
  };

  const renderStep = (targetPage: number, enabled: boolean, label: string, icon: React.ReactNode) =>
    enabled ? (
      <Button asChild variant="ghost" size="icon" className="lg:w-auto lg:px-4">
        <Link href={buildHref(targetPage)} scroll={scroll} aria-label={label}>
          {icon}
        </Link>
      </Button>
    ) : (
      <Button variant="ghost" size="icon" className="lg:w-auto lg:px-4" disabled aria-label={label}>
        {icon}
      </Button>
    );

  return (
    <nav aria-label="Pagination" className="flex items-center gap-1 select-none">
      {renderStep(page - 1, page > 1, "Previous page", <ChevronLeft />)}

      {getDisplayedPages(page, pageCount, neighborPageCount).map((displayedPage) => {
        if (!Number.isFinite(displayedPage)) {
          const isPrevious = displayedPage < 0;
          const targetPage = isPrevious
            ? Math.max(1, page - jumpedPageCount)
            : Math.min(pageCount, page + jumpedPageCount);
          return (
            <Button key={displayedPage} asChild variant="ghost" size="icon" className="group hidden lg:inline-flex">
              <Link href={buildHref(targetPage)} scroll={scroll} title={`${isPrevious ? "-" : "+"}${jumpedPageCount}`}>
                <MoreHorizontal className="block group-hover:hidden" />
                {isPrevious ? (
                  <ChevronsLeft className="hidden group-hover:block" />
                ) : (
                  <ChevronsRight className="hidden group-hover:block" />
                )}
              </Link>
            </Button>
          );
        }

        const isCurrent = displayedPage === page;
        return (
          <Button
            key={displayedPage}
            asChild
            variant={isCurrent ? "default" : "ghost"}
            size="icon"
            className={isCurrent ? undefined : "hidden lg:inline-flex"}
          >
            <Link href={buildHref(displayedPage)} scroll={scroll} aria-current={isCurrent ? "page" : undefined}>
              {displayedPage}
            </Link>
          </Button>
        );
      })}

      {renderStep(page + 1, page < pageCount, "Next page", <ChevronRight />)}
    </nav>
  );
}
