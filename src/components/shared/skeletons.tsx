import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Skeleton của các trang public, dùng làm `fallback` cho <Suspense>.
 * Lưới và tỉ lệ ảnh phải khớp danh sách thật, `count` = pageSize để trang không giật khi chuyển trang.
 */
function SkeletonStatus({ className, children }: { className?: string; children: ReactNode }) {
  const t = useTranslations("Common");
  return (
    <div role="status" className={className}>
      <span className="sr-only">{t("loading")}</span>
      {children}
    </div>
  );
}

const times = (count: number, render: (index: number) => ReactNode) => Array.from({ length: count }, (_, index) => render(index));

/** Danh sách dọc ảnh trái, chữ phải: /news, /search, trang tin tức */
export function PostListSkeleton({ count = 10 }: { count?: number }) {
  return (
    <SkeletonStatus className="space-y-9">
      {times(count, (index) => (
        <div
          key={index}
          className="grid items-center gap-5 border-b border-[#eceff3] pb-8 last:border-b-0 sm:grid-cols-[250px_minmax(0,1fr)]"
        >
          <Skeleton className="aspect-[3/2] rounded-md" />
          <div>
            <Skeleton className="h-6 w-36 rounded-full" />
            <Skeleton className="mt-3 h-5 w-full rounded" />
            <Skeleton className="mt-2 h-5 w-2/3 rounded" />
            <Skeleton className="mt-3 h-4 w-full rounded" />
            <Skeleton className="mt-2 h-4 w-4/5 rounded" />
          </div>
        </div>
      ))}
    </SkeletonStatus>
  );
}

/** Lưới thẻ sự kiện / đào tạo */
export function EventGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <SkeletonStatus className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {times(count, (index) => (
        <div key={index} className="overflow-hidden rounded-[16px] border border-[#dbe4f2]">
          <Skeleton className="aspect-[3/2] rounded-none" />
          <div className="p-4">
            <Skeleton className="h-4 w-full rounded" />
            <Skeleton className="mt-2 h-4 w-2/3 rounded" />
            <Skeleton className="mb-4 mt-3 h-4 w-1/2 rounded" />
            <div className="border-t border-[#e5eaf2] pt-3">
              <Skeleton className="h-5 w-24 rounded" />
            </div>
          </div>
        </div>
      ))}
    </SkeletonStatus>
  );
}

/** Khớp `MarketPostList` */
export function MarketPostListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <SkeletonStatus className="grid gap-6 lg:grid-cols-2">
      {times(count, (index) => (
        <div key={index} className="grid items-start gap-4 sm:grid-cols-[200px_minmax(0,1fr)]">
          <Skeleton className="aspect-[3/2] rounded-md" />
          <div>
            <Skeleton className="h-6 w-32 rounded-full" />
            <Skeleton className="mt-2 h-5 w-full rounded" />
            <Skeleton className="mt-2 h-5 w-2/3 rounded" />
            <Skeleton className="mt-3 h-4 w-full rounded" />
          </div>
        </div>
      ))}
    </SkeletonStatus>
  );
}

/** Lưới bìa ấn phẩm / tài liệu (3:4) */
export function DocumentGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <SkeletonStatus className="grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-4 xl:gap-6">
      {times(count, (index) => (
        <div key={index}>
          <Skeleton className="aspect-3/4 rounded-none" />
          <Skeleton className="mx-auto mt-3 h-4 w-11/12 rounded" />
          <Skeleton className="mx-auto mt-2 h-4 w-2/3 rounded" />
        </div>
      ))}
    </SkeletonStatus>
  );
}

/** Lưới logo hội viên */
export function MemberGridSkeleton({ count = 20 }: { count?: number }) {
  return (
    <SkeletonStatus className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-5">
      {times(count, (index) => (
        <div key={index} className="rounded-xl border border-[#edf1f5] p-4">
          <Skeleton className="aspect-square rounded-lg" />
          <Skeleton className="mx-auto mt-3 h-4 w-4/5 rounded" />
        </div>
      ))}
    </SkeletonStatus>
  );
}

/** Lưới video (khung nhúng 16:9) */
export function VideoGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <SkeletonStatus className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {times(count, (index) => (
        <div key={index}>
          <Skeleton className="aspect-video" />
          <Skeleton className="mt-3 h-5 w-4/5 rounded" />
        </div>
      ))}
    </SkeletonStatus>
  );
}

/** Các khối đặc, dùng cho quảng cáo và những vùng chỉ cần giữ chỗ */
export function BlocksSkeleton({
  count = 1,
  className,
  itemClassName,
}: {
  count?: number;
  className?: string;
  itemClassName: string;
}) {
  return (
    <SkeletonStatus className={className}>
      {times(count, (index) => (
        <Skeleton key={index} className={cn("w-full", itemClassName)} />
      ))}
    </SkeletonStatus>
  );
}
