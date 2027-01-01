import { Suspense } from "react";
import FallbackImage from "@/components/shared/fallback-image";
import { LinkPagination } from "@/components/base/link-pagination";
import HeaderSubMenu from "@/components/base/header-sub-menu";
import { getApiV10Member } from "@/api/vcci-news/endpoints/member";
import links from "@/links";
import { Building2 } from "lucide-react";
import { readPageParam } from "@/lib/utils/search-params";
import { buildHeaderSubMenu } from "@/lib/utils/header-menu";
import type { HeaderConfigRouteItem } from "@/api/vcci-news/types/route";
import { MemberGridSkeleton } from "@/components/shared/skeletons";

type MemberListProps = {
  title: string;
  /** newest = mới thêm trước; featured = theo thứ tự admin sắp xếp */
  order: "newest" | "featured";
  headerItem: HeaderConfigRouteItem | null;
  headerItems: HeaderConfigRouteItem[];
  pathname: string;
  searchParams: Record<string, string | string[] | undefined>;
};

const PAGE_SIZE = 20;

export default function MemberList({ title, order, headerItem, headerItems, pathname, searchParams }: MemberListProps) {
  const page = readPageParam(searchParams.page);
  const headerSubMenu = buildHeaderSubMenu(headerItem, headerItems);

  return (
    <div className="min-h-screen bg-white">
      {headerSubMenu.length ? <HeaderSubMenu items={headerSubMenu} /> : null}
      <div className="container mx-auto px-4 py-4 sm:px-6 lg:px-10 lg:pb-6">
        <h1 className="text-3xl font-bold leading-tight text-[#111827] md:text-4xl">{title}</h1>
        <div className="mb-8 mt-2 h-[3px] w-16 rounded-full bg-[#f5a400]" />
        <Suspense key={page} fallback={<MemberGridSkeleton count={PAGE_SIZE} />}>
          <MemberGrid order={order} pathname={pathname} page={page} />
        </Suspense>
      </div>
    </div>
  );
}

async function MemberGrid({ order, pathname, page }: Pick<MemberListProps, "order" | "pathname"> & { page: number }) {
  const response = await getApiV10Member({
    page,
    pageSize: PAGE_SIZE,
    filters: order === "featured" ? "is_featured==true" : undefined,
    sortField: order === "newest" ? "created_at" : "sort_order",
    sortOrder: order === "newest" ? "desc" : "asc",
  }).catch(() => null);
  const members = response?.responseData?.rows ?? [];
  const count = Number(response?.responseData?.count ?? 0);

  return (
    <>
      {members.length ? (
        <ul className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-5">
          {members.map((member) => {
            const website = member.website?.trim();
            const logoPath = member.logo?.path?.trim();
            const card = (
              <>
                <span className="relative block aspect-square overflow-hidden rounded-lg">
                  {logoPath ? (
                    <FallbackImage
                      src={links.resolveImageUrl(logoPath)}
                      alt={member.name ?? ""}
                      fill
                      sizes="(min-width: 1280px) 220px, (min-width: 768px) 33vw, 50vw"
                      className="object-contain"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-[#eef3fb]">
                      <Building2 aria-hidden="true" className="h-12 w-12 text-[#24469c]/40" />
                    </span>
                  )}
                </span>
                <span className="mt-3 block text-center text-sm font-semibold leading-snug text-[#1f2f57]">{member.name}</span>
              </>
            );
            const className = "block h-full rounded-xl border border-[#edf1f5] bg-white p-4";
            return (
              <li key={member.id}>
                {website ? (
                  <a href={website} target="_blank" rel="noreferrer" className={`${className} transition hover:border-[#14519f]`}>
                    {card}
                  </a>
                ) : (
                  <div className={className}>{card}</div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-2xl border border-[#edf1f5] px-6 py-12 text-center text-gray-600">Chưa có hội viên.</p>
      )}
      <div className="flex justify-center pt-8">
        <LinkPagination page={page} pageCount={Math.ceil(count / PAGE_SIZE)} pathname={pathname} />
      </div>
    </>
  );
}
