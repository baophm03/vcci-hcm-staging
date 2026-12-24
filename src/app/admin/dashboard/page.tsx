"use client";

import Link from "next/link";
import { Clock3, Mail, MessageSquare, Newspaper, Plus, type LucideIcon } from "lucide-react";
import { useGetApiV10DashboardOverview } from "@/api/vcci-news/endpoints/dashboard";
import type { DashboardOverview } from "@/api/vcci-news/models/dashboardOverview";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { usePermission } from "@/hooks/usePermission";
import { cn } from "@/lib/utils";
import { formatDateTime } from "../news/_components/utils";
import { DashboardList, DashboardSection, PostList } from "./_components/dashboard-section";
import { MonthlyPostsChart } from "./_components/monthly-posts-chart";

const CONTACT_PATH = "/admin/contact-management/contact-requests";
const NEWSLETTER_PATH = "/admin/contact-management/newsletter-emails";
const APPROVAL_PATH = "/admin/post-approval";

const formatNumber = (value: number) => value.toLocaleString("vi-VN");

interface StatItem {
  label: string;
  value: number;
  note: string;
  href: string;
  icon: LucideIcon;
  /** Có việc cần xử lý -> làm nổi bật */
  needsAction?: boolean;
}

function getStats({ posts, pending_posts, contacts, newsletter }: DashboardOverview): StatItem[] {
  const stats: StatItem[] = [];
  if (posts) {
    stats.push(
      {
        label: "Bài đã xuất bản",
        value: posts.published,
        note: `${formatNumber(posts.draft)} bản nháp · ${formatNumber(posts.rejected)} bị từ chối`,
        href: "/admin/news",
        icon: Newspaper,
      },
      {
        label: "Bài chờ duyệt",
        value: posts.pending,
        note: posts.pending > 0 ? "Cần duyệt hoặc từ chối" : "Không có bài nào đang chờ",
        href: pending_posts ? APPROVAL_PATH : "/admin/news?status=pending",
        icon: Clock3,
        needsAction: posts.pending > 0,
      },
    );
  }
  if (contacts) {
    stats.push({
      label: "Liên hệ trong 7 ngày",
      value: contacts.last_7_days,
      note: `Tổng ${formatNumber(contacts.total)} đơn liên hệ`,
      href: CONTACT_PATH,
      icon: MessageSquare,
    });
  }
  if (newsletter) {
    stats.push({
      label: "Email đăng ký chưa xem",
      value: newsletter.unseen,
      note: `Tổng ${formatNumber(newsletter.total)} email nhận tin`,
      href: NEWSLETTER_PATH,
      icon: Mail,
      needsAction: newsletter.unseen > 0,
    });
  }
  return stats;
}

function getContentSummary({ members, partners, advertisements, files }: DashboardOverview) {
  const visible = (item: { active: number; total: number }) =>
    `${formatNumber(item.active)}/${formatNumber(item.total)} đang hiển thị`;

  return [
    members && { label: "Hội viên", value: visible(members), href: "/admin/members" },
    partners && { label: "Đối tác", value: visible(partners), href: "/admin/partners" },
    advertisements && { label: "Quảng cáo", value: visible(advertisements), href: "/admin/advertisements" },
    files && { label: "Thư viện ảnh", value: `${formatNumber(files.total)} tệp`, href: "/admin/media" },
  ].filter((item) => item !== null);
}

function StatCard({ label, value, note, href, icon: Icon, needsAction }: StatItem) {
  return (
    <Link href={href} className="block rounded-2xl">
      <Card className="flex h-full items-start justify-between gap-3 p-4 transition sm:p-5 hover:border-[#063e8e]/30 hover:shadow-md">
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <p
            className={cn(
              "mt-1.5 text-2xl font-semibold tabular-nums text-[#163b73]",
              needsAction && "text-[#c7760d]",
            )}
          >
            {formatNumber(value)}
          </p>
          <p className="mt-1 text-xs text-gray-500">{note}</p>
        </div>
        <Icon className={cn("hidden h-5 w-5 shrink-0 text-[#063e8e] sm:block", needsAction && "text-[#c7760d]")} />
      </Card>
    </Link>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-label="Đang tải tổng quan">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-28 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        <Skeleton className="h-96 rounded-2xl xl:col-span-2" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const canCreatePost = usePermission("POSTS", "CREATE");
  const { data, isLoading, isFetching, refetch } = useGetApiV10DashboardOverview();
  const overview = data?.responseData;

  if (isLoading) return <DashboardSkeleton />;

  if (!overview) {
    return (
      <Card className="flex flex-col items-center gap-4 p-10 text-center">
        <p className="text-sm text-gray-500">Không tải được dữ liệu tổng quan.</p>
        <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
          {isFetching ? "Đang tải..." : "Thử lại"}
        </Button>
      </Card>
    );
  }

  const { posts, pending_posts: pendingPosts, contacts } = overview;
  const stats = getStats(overview);
  const contentSummary = getContentSummary(overview);
  const hasPending = Boolean(pendingPosts?.length);
  const hasMain = Boolean(posts) || hasPending;
  const hasAside = Boolean(posts || contacts);

  if (stats.length === 0 && contentSummary.length === 0 && !pendingPosts) {
    return (
      <Card className="p-10 text-center text-sm text-gray-500">
        Tài khoản của bạn chưa có quyền xem dữ liệu nào trên trang tổng quan.
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      {canCreatePost ? (
        <div className="flex justify-end">
          <Button asChild>
            <Link href={`/admin/news/new?returnTo=${encodeURIComponent("/admin/dashboard")}`}>
              <Plus className="h-4 w-4" />
              Viết bài mới
            </Link>
          </Button>
        </div>
      ) : null}

      {stats.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {stats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </div>
      ) : null}

      <div className={cn("grid items-start gap-5", hasMain && hasAside && "xl:grid-cols-3")}>
        {hasMain ? (
          <div className="min-w-0 space-y-5 xl:col-span-2">
            {pendingPosts && hasPending ? (
              <DashboardSection title="Bài chờ duyệt" href={APPROVAL_PATH} linkLabel="Đến trang duyệt">
                <PostList posts={pendingPosts} href={APPROVAL_PATH} emptyText="" />
              </DashboardSection>
            ) : null}
            {posts ? (
              <DashboardSection title="Bài viết cập nhật gần đây" href="/admin/news">
                <PostList posts={posts.recent} emptyText="Chưa có bài viết nào." />
              </DashboardSection>
            ) : null}
          </div>
        ) : null}

        {hasAside ? (
          <div className="min-w-0 space-y-5">
            {posts ? (
              <DashboardSection title="Bài xuất bản theo tháng">
                <div className="px-5 pb-4">
                  <MonthlyPostsChart data={posts.published_by_month} />
                </div>
              </DashboardSection>
            ) : null}
            {contacts ? (
              <DashboardSection title="Liên hệ mới nhất" href={CONTACT_PATH}>
                <DashboardList
                  emptyText="Chưa có đơn liên hệ nào."
                  items={contacts.recent.map((contact) => ({
                    id: contact.id,
                    title: contact.fullname,
                    meta: [contact.title, formatDateTime(contact.created_at)].filter(Boolean).join(" · "),
                    href: CONTACT_PATH,
                  }))}
                />
              </DashboardSection>
            ) : null}
          </div>
        ) : null}
      </div>

      {contentSummary.length > 0 ? (
        <Card className="flex flex-wrap gap-x-8 gap-y-3 px-5 py-4">
          {contentSummary.map((item) => (
            <Link key={item.label} href={item.href} className="group text-sm">
              <span className="font-medium text-[#163b73] group-hover:underline">{item.label}</span>
              <span className="ml-2 tabular-nums text-gray-500">{item.value}</span>
            </Link>
          ))}
        </Card>
      ) : null}
    </div>
  );
}
