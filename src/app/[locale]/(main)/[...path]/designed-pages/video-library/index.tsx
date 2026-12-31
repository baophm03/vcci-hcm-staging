import { Suspense } from "react";
import { LinkPagination } from "@/components/base/link-pagination";
import HeaderSubMenu from "@/components/base/header-sub-menu";
import { getApiV10Video } from "@/api/vcci-news/endpoints/video";
import type { Video } from "@/api/vcci-news/models/video";
import { readPageParam } from "@/lib/utils/search-params";
import { buildHeaderSubMenu } from "@/lib/utils/header-menu";
import type { HeaderConfigRouteItem } from "@/api/vcci-news/types/route";
import { VideoGridSkeleton } from "@/components/shared/skeletons";

type VideoLibraryProps = {
  title: string;
  headerItem: HeaderConfigRouteItem | null;
  headerItems: HeaderConfigRouteItem[];
  pathname: string;
  searchParams: Record<string, string | string[] | undefined>;
};

const PAGE_SIZE = 12;

const youtubeId = (url: string) =>
  url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/)?.[1] ?? null;

export default function VideoLibrary({ title, headerItem, headerItems, pathname, searchParams }: VideoLibraryProps) {
  const page = readPageParam(searchParams.page);
  const headerSubMenu = buildHeaderSubMenu(headerItem, headerItems);

  return (
    <div className="min-h-screen bg-white">
      {headerSubMenu.length ? <HeaderSubMenu items={headerSubMenu} /> : null}
      <div className="container mx-auto px-4 py-4 sm:px-6 lg:px-10 lg:pb-6">
        <h1 className="text-3xl font-bold leading-tight text-[#111827] md:text-4xl">{title}</h1>
        <div className="mb-8 mt-2 h-[3px] w-16 rounded-full bg-[#f5a400]" />
        <Suspense key={page} fallback={<VideoGridSkeleton count={PAGE_SIZE} />}>
          <VideoGrid pathname={pathname} page={page} />
        </Suspense>
      </div>
    </div>
  );
}

async function VideoGrid({ pathname, page }: { pathname: string; page: number }) {
  const response = await getApiV10Video({ page, pageSize: PAGE_SIZE, sortField: "created_at", sortOrder: "desc" }).catch(() => null);
  const data = response?.responseData as { count?: number; rows?: Video[] } | undefined;
  const videos = data?.rows ?? [];

  return (
    <>
      {videos.length ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {videos.map((video) => {
            const id = youtubeId(video.url);
            return (
              <article key={video.id}>
                {id ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${id}`}
                    title={video.name}
                    loading="lazy"
                    allowFullScreen
                    className="aspect-video w-full rounded-xl border-0 bg-[#edf1f5]"
                  />
                ) : null}
                <h2 className="mt-3 text-base font-bold leading-snug text-[#111827]">
                  <a href={video.url} target="_blank" rel="noreferrer" className="hover:text-[#144c9c]">
                    {video.name}
                  </a>
                </h2>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="rounded-2xl border border-[#edf1f5] px-6 py-12 text-center text-gray-600">Chưa có video.</p>
      )}
      <div className="flex justify-center pt-8">
        <LinkPagination page={page} pageCount={Math.ceil(Number(data?.count ?? 0) / PAGE_SIZE)} pathname={pathname} />
      </div>
    </>
  );
}
