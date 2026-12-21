"use client";

import Link from "next/link";
import dayjs from "dayjs";
import {
  ArrowRight,
  FolderTree,
  Globe,
  Image as ImageIcon,
  LayoutTemplate,
  Mail,
  Newspaper,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  useGetApiV10Post,
  useGetApiV10PostId,
} from "@/api/vcci-news/endpoints/post";
import { useGetApiV10File, useGetApiV10FileId } from "@/api/vcci-news/endpoints/file";
import { useGetApiV10Video } from "@/api/vcci-news/endpoints/video";
import { useGetApiV10Contact } from "@/api/vcci-news/endpoints/contact";
import { useGetApiV10NewsletterSubscription } from "@/api/vcci-news/endpoints/newsletter-subscription";
import { useGetApiV10HeaderConfigTree } from "@/api/vcci-news/endpoints/header-config";
import { useGetApiV10Banner } from "@/api/vcci-news/endpoints/banner";
import { useGetApiV10SiteInformation } from "@/api/vcci-news/endpoints/site-information";
import { resolveCmsFileUrl, toAdminMediaItem } from "@/lib/utils/file";
import type { AdminMediaItem } from "@/mockdata/admin-news";
import { ComponentType, useMemo } from "react";

function formatDateTime(value: string) {
  if (!value) return "—";
  return dayjs(value).format("DD/MM/YYYY HH:mm");
}

function extractRows(responseData: unknown): any[] {
  if (!responseData || typeof responseData !== "object") return [];
  const rows = (responseData as { rows?: unknown }).rows;
  return Array.isArray(rows) ? rows : [];
}

function extractCount(queryData: unknown): number {
  const responseData = (queryData as { responseData?: unknown } | undefined)?.responseData;
  if (!responseData || typeof responseData !== "object") return 0;
  const count = Number((responseData as { count?: unknown }).count);
  return Number.isFinite(count) ? count : extractRows(responseData).length;
}

type DashboardMetric = {
  title: string;
  value: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
  href: string;
};

type DashboardShortcut = {
  title: string;
  description: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
};

type ActivityItem = {
  id: string;
  title: string;
  description: string;
  time: string;
  badge: string;
  href: string;
};

interface SpotlightPostItem {
  id: string;
  title: string;
  thumbnail_id?: string | null;
  updated_at?: string | null;
  created_at?: string | null;
}

function SpotlightThumbnail({ fileId }: { fileId?: string | null }) {
  const { data } = useGetApiV10FileId(fileId ?? "", {
    query: { enabled: Boolean(fileId) },
  });
  const file = (data as any)?.responseData ?? (data as any)?.data?.responseData;
  const url = file?.path ? resolveCmsFileUrl(file.path) : null;

  if (!url) {
    return (
      <div className="flex h-full items-center justify-center text-[#063e8e]">
        <Newspaper className="h-5 w-5" />
      </div>
    );
  }

  return <Image
    src={url}
    alt={file?.original ?? "thumbnail"}
    fill
    className="object-cover"
    unoptimized
  />;
}

export default function AdminDashboardPage() {
  const postsQuery = useGetApiV10Post({
    page: 1,
    pageSize: 6,
    sortField: "updated_at",
    sortOrder: "desc",
  });
  const filesQuery = useGetApiV10File({
    page: 1,
    pageSize: 6,
    sortField: "created_at",
    sortOrder: "desc",
  });
  const videosQuery = useGetApiV10Video({
    page: 1,
    pageSize: 1,
    sortField: "created_at",
    sortOrder: "desc",
  });
  const contactsQuery = useGetApiV10Contact({
    page: 1,
    pageSize: 6,
    sortField: "created_at",
    sortOrder: "desc",
  });
  const newsletterQuery = useGetApiV10NewsletterSubscription({
    page: 1,
    pageSize: 1,
    sortField: "created_at",
    sortOrder: "desc",
  });
  const headerConfigTreeQuery = useGetApiV10HeaderConfigTree();
  const bannersQuery = useGetApiV10Banner({
    page: 1,
    pageSize: 200,
    sortField: "created_at",
    sortOrder: "desc",
  });
  const siteInfoQuery = useGetApiV10SiteInformation();

  const newsItems = useMemo(
    () => extractRows((postsQuery.data as any)?.responseData),
    [postsQuery.data],
  );
  const mediaItems = useMemo<AdminMediaItem[]>(
    () => extractRows((filesQuery.data as any)?.responseData).map(toAdminMediaItem),
    [filesQuery.data],
  );
  const contactRequests = useMemo(
    () => extractRows((contactsQuery.data as any)?.responseData),
    [contactsQuery.data],
  );
  const banners = useMemo(
    () => extractRows((bannersQuery.data as any)?.responseData),
    [bannersQuery.data],
  );

  const postCount = extractCount(postsQuery.data);
  const fileCount = extractCount(filesQuery.data);
  const videoCount = extractCount(videosQuery.data);
  const contactCount = extractCount(contactsQuery.data);
  const newsletterCount = extractCount(newsletterQuery.data);
  const bannerCount = extractCount(bannersQuery.data);

  const headerConfigTree = useMemo(
    () => {
      const raw = (headerConfigTreeQuery.data as any)?.responseData;
      return Array.isArray(raw) ? raw : [];
    },
    [headerConfigTreeQuery.data],
  );

  const headerConfigCount = useMemo(() => {
    const walk = (nodes: any[]): number =>
      nodes.reduce(
        (total, node) => total + 1 + walk(Array.isArray(node?.children) ? node.children : []),
        0,
      );
    return walk(headerConfigTree);
  }, [headerConfigTree]);

  const siteInfo = useMemo(
    () =>
      (siteInfoQuery.data as any)?.responseData ??
      (siteInfoQuery.data as any)?.data?.responseData,
    [siteInfoQuery.data],
  );

  const isLoading =
    postsQuery.isLoading ||
    filesQuery.isLoading ||
    videosQuery.isLoading ||
    contactsQuery.isLoading ||
    newsletterQuery.isLoading ||
    bannersQuery.isLoading;

  const activeBanners = useMemo(
    () => banners.filter((item: any) => item?.status === "ACTIVE" || item?.status === 1),
    [banners],
  );

  const metrics = useMemo<DashboardMetric[]>(() => {
    return [
      {
        title: "Tài nguyên media",
        value: String(fileCount + videoCount),
        description: `${fileCount} ảnh, ${videoCount} video`,
        icon: ImageIcon,
        href: "/admin/media",
      },
      {
        title: "Banner",
        value: String(activeBanners.length),
        description: `đang hoạt động / tổng ${bannerCount} banner`,
        icon: Globe,
        href: "/admin/base-config",
      },
      {
        title: "Danh mục menu header",
        value: String(headerConfigCount),
        description: `${headerConfigCount} mục điều hướng`,
        icon: FolderTree,
        href: "/admin/header-config",
      },
      {
        title: "Email nhận tin",
        value: String(newsletterCount),
        description: `${newsletterCount} email đăng ký nhận thông tin`,
        icon: Mail,
        href: "/admin/contact-management/newsletter-emails",
      },
    ];
  }, [activeBanners, bannerCount, fileCount, headerConfigCount, newsletterCount, videoCount]);

  const shortcuts = useMemo<DashboardShortcut[]>(
    () => [
      {
        title: "Cấu hình chung",
        description: "Logo, banner, chi nhánh liên hệ và mạng xã hội",
        href: "/admin/base-config",
        icon: Globe,
      },
      {
        title: "Cấu hình danh mục",
        description: "Menu header và bài viết theo danh mục",
        href: "/admin/header-config",
        icon: FolderTree,
      },
      {
        title: "Quản lý bài viết",
        description: "Tin tức, bài viết trang và nội dung xuất bản",
        href: "/admin/news",
        icon: LayoutTemplate,
      },
      {
        title: "Quản lý liên hệ",
        description: "Email nhận tin, đơn liên hệ và đăng ký hội viên",
        href: "/admin/contact-management/newsletter-emails",
        icon: Mail,
      },
    ],
    [],
  );

  const recentActivities = useMemo<ActivityItem[]>(() => {
    const items: ActivityItem[] = [
      ...newsItems.map((item: any) => ({
        id: `news-${item.id}`,
        title: item.title ?? "",
        description: "Cập nhật trong Quản lý bài viết",
        time: item.updated_at || item.created_at || "",
        badge: "Bài viết",
        href: "/admin/news",
      })),
      ...mediaItems.map((item) => ({
        id: `media-${item.id}`,
        title: item.name,
        description: "Cập nhật trong kho ảnh website",
        time: item.updated_at,
        badge: "Ảnh",
        href: "/admin/media",
      })),
      ...contactRequests.map((item: any) => ({
        id: `contact-${item.id}`,
        title: item.fullname ?? "",
        description: item.title ?? "Đơn liên hệ từ website",
        time: item.created_at ?? "",
        badge: "Liên hệ",
        href: "/admin/contact-management/contact-requests",
      })),
    ];

    return items
      .filter((item) => item.id)
      .sort((left, right) => dayjs(right.time).valueOf() - dayjs(left.time).valueOf())
      .slice(0, 6);
  }, [contactRequests, mediaItems, newsItems]);

  const spotlightNews = useMemo<SpotlightPostItem[]>(
    () =>
      newsItems.slice(0, 3).map((item: any) => ({
        id: String(item?.id ?? ""),
        title: item?.title ?? "",
        thumbnail_id: item?.thumbnail_id ?? null,
        updated_at: item?.updated_at ?? null,
        created_at: item?.created_at ?? null,
      })),
    [newsItems],
  );


  if (isLoading) {
    return (
      <div className="grid gap-5 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={`dashboard-loading-${index}`}
            className="h-40 animate-pulse rounded-[28px] border border-[#063e8e]/10 bg-white"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <Card className="overflow-hidden rounded-[30px] border-[#063e8e]/10 bg-[linear-gradient(135deg,#ffffff_0%,#f5f9ff_55%,#ebf3ff_100%)] shadow-[0_18px_55px_rgba(6,62,142,0.08)]">
          <CardContent className="flex h-full flex-col p-6 sm:p-7">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#063e8e]/10 bg-white/90 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#063e8e]">
                <Sparkles className="h-3.5 w-3.5" />
                Tổng quan hệ thống
              </div>
              <div>
                <h2 className="text-3xl font-semibold text-[#163b73]">Dashboard quản trị VCCI News</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                  Theo dõi nhanh nội dung, tài nguyên media, cấu hình website và các biểu mẫu từ
                  người dùng ngay trên một màn hình tổng hợp.
                </p>
              </div>
            </div>

            <div className="mt-auto grid gap-3 pt-6 sm:grid-cols-2">
              <Link
                href="/admin/news"
                className="rounded-[24px] border border-[#063e8e]/10 bg-white/90 p-4 transition hover:border-[#063e8e]/20 hover:shadow-sm"
              >
                <div className="text-xs uppercase tracking-[0.16em] text-slate-400">Xuất bản</div>
                <div className="mt-2 text-2xl font-semibold text-[#163b73]">{postCount}</div>
                <div className="mt-1 text-sm text-slate-500">bài viết đang quản lý</div>
              </Link>
              <Link
                href="/admin/contact-management/contact-requests"
                className="rounded-[24px] border border-[#063e8e]/10 bg-white/90 p-4 transition hover:border-[#063e8e]/20 hover:shadow-sm"
              >
                <div className="text-xs uppercase tracking-[0.16em] text-slate-400">Phản hồi</div>
                <div className="mt-2 text-2xl font-semibold text-[#163b73]">{contactCount}</div>
                <div className="mt-1 text-sm text-slate-500">đơn đang cần theo dõi</div>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[30px] border-[#063e8e]/10 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl text-[#163b73]">Thông tin website</CardTitle>
            <CardDescription className="text-slate-600">
              Tóm tắt nhận diện và cấu hình chung đang hiển thị.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-[24px] border border-[#063e8e]/10 bg-[#f8fbff] p-4">
              <div className="text-xs uppercase tracking-[0.14em] text-slate-400">Website</div>
              <div className="mt-2 text-lg font-semibold text-[#163b73]">
                {siteInfo?.website_name || "Chưa cấu hình"}
              </div>
              <div className="mt-1 truncate text-sm text-slate-500">
                {siteInfo?.website_link || "—"}
              </div>
            </div>

            <div className="rounded-[24px] border border-[#063e8e]/10 bg-white p-4">
              <div className="text-xs uppercase tracking-[0.14em] text-slate-400">Liên hệ</div>
              <div className="mt-2 text-lg font-semibold text-[#163b73]">
                {siteInfo?.hotline || "Chưa cấu hình hotline"}
              </div>
              <div className="mt-1 text-sm text-slate-500">
                {siteInfo?.email || siteInfo?.address || "—"}
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Link key={metric.title} href={metric.href}>
            <Card className="h-full rounded-[28px] border-[#063e8e]/10 shadow-sm transition hover:-translate-y-0.5 hover:border-[#063e8e]/20 hover:shadow-[0_16px_40px_rgba(6,62,142,0.1)]">
              <CardContent className="flex h-full flex-col justify-between gap-5 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium text-slate-500">{metric.title}</div>
                    <div className="mt-3 text-3xl font-semibold text-[#163b73]">{metric.value}</div>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf4ff] text-[#063e8e]">
                    <metric.icon className="h-5 w-5" />
                  </div>
                </div>
                <div className="text-sm leading-6 text-slate-500">{metric.description}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="rounded-[30px] border-[#063e8e]/10 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle className="text-xl text-[#163b73]">Hoạt động gần đây</CardTitle>
                <CardDescription className="text-slate-600">
                  Các cập nhật mới nhất từ bài viết, kho ảnh và biểu mẫu liên hệ.
                </CardDescription>
              </div>
              <Badge variant="outline" className="border-[#063e8e]/15 text-[#063e8e]">
                {recentActivities.length} mục
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentActivities.length === 0 ? (
              <div className="rounded-[24px] border border-[#063e8e]/10 bg-white p-6 text-center text-sm text-slate-500">
                Không có dữ liệu hoạt động
              </div>
            ) : (
              recentActivities.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="flex items-start justify-between gap-4 rounded-[24px] border border-[#063e8e]/10 bg-white p-4 transition hover:bg-[#f8fbff]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="border-[#063e8e]/15 text-[#063e8e]">
                        {item.badge}
                      </Badge>
                      <span className="text-xs text-slate-400">{formatDateTime(item.time)}</span>
                    </div>
                    <div className="mt-2 line-clamp-1 text-sm font-semibold text-[#163b73]">
                      {item.title || "—"}
                    </div>
                    <div className="mt-1 line-clamp-2 text-sm text-slate-500">{item.description}</div>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="rounded-[30px] border-[#063e8e]/10 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-xl text-[#163b73]">Lối tắt quản trị</CardTitle>
            <CardDescription className="text-slate-600">
              Truy cập nhanh vào các module quan trọng trong admin.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {shortcuts.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="rounded-[24px] border border-[#063e8e]/10 bg-[#f8fbff] p-4 transition hover:border-[#063e8e]/20 hover:bg-white"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#063e8e] shadow-sm">
                  <item.icon className="h-5 w-5" />
                </div>
                <div className="mt-4 text-sm font-semibold text-[#163b73]">{item.title}</div>
                <div className="mt-1 text-sm leading-6 text-slate-500">{item.description}</div>
              </Link>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1fr_0.9fr]">
        <Card className="rounded-[30px] border-[#063e8e]/10 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle className="text-xl text-[#163b73]">Nội dung nổi bật</CardTitle>
                <CardDescription className="text-slate-600">
                  Các bài viết mới nhất đang được quản lý trong admin.
                </CardDescription>
              </div>
              <Button asChild variant="outline" className="rounded-xl border-[#063e8e]/15 text-[#063e8e]">
                <Link href="/admin/news">Xem tất cả</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {spotlightNews.length === 0 ? (
              <div className="rounded-[24px] border border-[#063e8e]/10 bg-white p-6 text-center text-sm text-slate-500">
                Không có dữ liệu bài viết
              </div>
            ) : (
              spotlightNews.map((item) => (
                <Link
                  key={item.id}
                  href={`/admin/news/${item.id}`}
                  className="flex gap-4 rounded-[24px] border border-[#063e8e]/10 bg-white p-4 transition hover:bg-[#f8fbff]"
                >
                  <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl bg-[#eef4ff]">
                    <SpotlightThumbnail fileId={item.thumbnail_id} />
                  </div>
                  <div className="min-w-0">
                    <div className="line-clamp-2 text-sm font-semibold text-[#163b73]">
                      {item.title || "—"}
                    </div>
                    <div className="mt-2 text-xs text-slate-400">
                      {formatDateTime(item.updated_at || item.created_at || "")}
                    </div>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="rounded-[30px] border-[#063e8e]/10 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle className="text-xl text-[#163b73]">Kho ảnh website</CardTitle>
                <CardDescription className="text-slate-600">
                  Ảnh mới nhất trong thư viện media.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="border-[#063e8e]/15 text-[#063e8e]">
                  {fileCount} ảnh
                </Badge>
                <Button asChild variant="outline" className="rounded-xl border-[#063e8e]/15 text-[#063e8e]">
                  <Link href="/admin/media">Xem tất cả</Link>
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3">
              {mediaItems.length === 0 ? (
                <div className="col-span-3 rounded-[24px] border border-[#063e8e]/10 bg-white py-10 text-center text-sm text-slate-500">
                  Không có dữ liệu ảnh
                </div>
              ) : (
                mediaItems.slice(0, 6).map((item) => (
                  <Link
                    key={item.id}
                    href="/admin/media"
                    className="relative aspect-square overflow-hidden rounded-2xl bg-[#eef4ff]"
                  >
                    <Image
                      src={item.url}
                      alt={item.alt || item.name}
                      fill
                      className="object-cover transition hover:scale-105"
                    />
                  </Link>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
