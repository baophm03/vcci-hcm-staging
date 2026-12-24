import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getApiV10Member } from "@/api/vcci-news/endpoints/member";
import links from "@/links";
import { ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { MembersSwiper } from "./components/members-swiper";

const SECTION_LINK = "/hoi-vien/hoi-vien-moi";

function FeaturedMembersShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <aside className="flex-1 rounded-[16px] bg-[#f7b500] p-4 shadow-[0_18px_34px_rgba(247,181,0,0.18)] md:p-5">
      <div className="flex items-center justify-between gap-3 pb-10">
        <div>
          <h2 className="client-section-title uppercase text-[#20449a]">
            {title}
          </h2>
          <div className="mt-2.5 h-1 w-10 rounded-full bg-white" />
        </div>

        <Link
          href={SECTION_LINK}
          className="text-[#20449a] transition-colors hover:text-white"
        >
          <ChevronRight className="h-5 w-5" />
        </Link>
      </div>
      {children}
    </aside>
  );
}

export function FeaturedMembersSkeleton() {
  const t = useTranslations();
  return (
    <FeaturedMembersShell title={t("Home.featuredMembers")}>
      <div className="rounded-[14px] bg-white/40 px-5 py-10 text-center text-sm text-[#1e2f5e]/70">
        {t("Common.loadingData")}
      </div>
    </FeaturedMembersShell>
  );
}

export async function FeaturedMembers() {
  const t = await getTranslations();
  const response = await getApiV10Member({
    page: 1,
    pageSize: 12,
    sortField: "sort_order",
    sortOrder: "asc",
  }).catch(() => null);

  const rows = response?.responseData?.rows ?? [];
  const displayMembers = rows.slice(0, 9).map((member) => ({
    id: String(member.id),
    name: member.name ?? "",
    image: member.logo?.path ? links.resolveImageUrl(member.logo.path) || "/img-error.png" : "/img-error.png",
    detailUrl: member.website?.trim() || null,
  }));

  return (
    <FeaturedMembersShell title={t("Home.featuredMembers")}>
      {displayMembers.length === 0 ? (
        <div className="rounded-[14px] bg-white/40 px-5 py-10 text-center text-sm text-[#1e2f5e]/70">
          {t("Common.noData")}
        </div>
      ) : (
        <MembersSwiper members={displayMembers} />
      )}
    </FeaturedMembersShell>
  );
}
