import { localizedName } from "@/lib/i18n/localize";
import { useLocale } from "next-intl";
import SidebarAdvertisements from "@/components/shared/sidebar-advertisements";
import { PostDetailContent } from "@/components/shared/post-detail";
import { findDisplayPageForPost } from "@/lib/utils/dynamic-post";
import type { HeaderConfigRouteItem } from "@/api/vcci-news/types/route";
import type { DynamicPostItem } from "@/api/vcci-news/types/post";

type NewsDetailPageProps = {
  post: DynamicPostItem;
  headerItem: HeaderConfigRouteItem | null;
};

export default function NewsDetailPage({
  post,
  headerItem,
}: NewsDetailPageProps) {
  const locale = useLocale();
  const primaryCategory =
    localizedName(findDisplayPageForPost(post), locale) || headerItem?.name || (locale === "en" ? "News" : "Tin tức");

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-4 lg:pb-6 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-12">
          <main className="min-w-0">
            <PostDetailContent post={post} primaryCategory={primaryCategory} />
          </main>

          <aside className="space-y-5 xl:pt-0">
            <SidebarAdvertisements count={3} startIndex={0} />
          </aside>
        </div>
      </div>
    </div>
  );
}
