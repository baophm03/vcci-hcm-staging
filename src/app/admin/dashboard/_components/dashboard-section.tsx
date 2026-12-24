import Link from "next/link";
import type { ReactNode } from "react";
import type { DashboardPost } from "@/api/vcci-news/models/dashboardPost";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getPostStatusBadgeVariant, getPostStatusLabel } from "@/lib/utils/post-status";
import { formatDateTime } from "../../news/_components/utils";

interface DashboardSectionProps {
  title: string;
  href?: string;
  linkLabel?: string;
  children: ReactNode;
}

export function DashboardSection({ title, href, linkLabel = "Xem tất cả", children }: DashboardSectionProps) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-4">
        <h2 className="text-base font-semibold text-[#163b73]">{title}</h2>
        {href ? (
          <Link href={href} className="shrink-0 text-sm font-medium text-[#063e8e] hover:underline">
            {linkLabel}
          </Link>
        ) : null}
      </div>
      {children}
    </Card>
  );
}

interface DashboardListItem {
  id: string;
  title: string;
  meta: string;
  href: string;
  aside?: ReactNode;
}

export function DashboardList({ items, emptyText }: { items: DashboardListItem[]; emptyText: string }) {
  if (items.length === 0) {
    return <p className="border-t border-[#063e8e]/10 px-5 py-6 text-sm text-gray-500">{emptyText}</p>;
  }

  return (
    <ul className="divide-y divide-[#063e8e]/10 border-t border-[#063e8e]/10">
      {items.map((item) => (
        <li key={item.id}>
          <Link
            href={item.href}
            className="flex items-center justify-between gap-4 px-5 py-3 transition-colors hover:bg-[#f8fbff]"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[#163b73]" title={item.title}>
                {item.title}
              </p>
              <p className="mt-0.5 truncate text-xs text-gray-500">{item.meta}</p>
            </div>
            {item.aside}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function PostList({
  posts,
  emptyText,
  href,
}: {
  posts: DashboardPost[];
  emptyText: string;
  /** Mặc định mở trang sửa của từng bài */
  href?: string;
}) {
  return (
    <DashboardList
      emptyText={emptyText}
      items={posts.map((post) => ({
        id: post.id,
        title: post.title,
        meta: [formatDateTime(post.updated_at), post.editor_name].filter(Boolean).join(" · "),
        href: href ?? `/admin/news/${post.id}?returnTo=${encodeURIComponent("/admin/dashboard")}`,
        aside: (
          <Badge variant={getPostStatusBadgeVariant(post.status)} className="shrink-0">
            {getPostStatusLabel(post.status)}
          </Badge>
        ),
      }))}
    />
  );
}
