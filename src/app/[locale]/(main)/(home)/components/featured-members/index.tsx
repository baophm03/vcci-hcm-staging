import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getApiV10Member } from "@/api/vcci-news/endpoints/member";
import type { Member } from "@/api/vcci-news/models/member";
import { resolveCmsFileUrl } from "@/lib/utils/file";
import { ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { MembersSwiper, type FeaturedMemberItem } from "./members-swiper";

const SECTION_LINK = "/hoi-vien/hoi-vien-moi";
const DISPLAY_LIMIT = 9;

const normalizeWebsiteUrl = (value?: string | null) => {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

const toFeaturedMember = (member: Member): FeaturedMemberItem => ({
  id: String(member.id),
  name: member.name ?? "",
  logoUrl: member.logo?.path?.trim() ? resolveCmsFileUrl(member.logo.path) : null,
  websiteUrl: normalizeWebsiteUrl(member.website),
});

function FeaturedMembersShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <aside className="flex min-w-0 flex-col">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="client-section-title uppercase text-[#24469c]">{title}</h2>
          <div className="mt-2.5 h-[4px] w-[40px] rounded-full bg-[#f7b500]" />
        </div>

        <Link
          href={SECTION_LINK}
          aria-label={title}
          className="text-[#24469c] transition-colors hover:text-[#1b55a1]"
        >
          <ChevronRight aria-hidden="true" className="h-5 w-5" />
        </Link>
      </div>
      {children}
    </aside>
  );
}

export function FeaturedMembersSkeleton() {
  const t = useTranslations("Home");
  return (
    <FeaturedMembersShell title={t("featuredMembers")}>
      <div className="min-h-[336px] flex-1 animate-pulse rounded-xl bg-[#eef3fb]" />
    </FeaturedMembersShell>
  );
}

export async function FeaturedMembers() {
  const t = await getTranslations();
  const response = await getApiV10Member({
    page: 1,
    pageSize: DISPLAY_LIMIT,
    sortField: "created_at",
    sortOrder: "desc",
  }).catch(() => null);

  const members = (response?.responseData?.rows ?? [])
    .slice(0, DISPLAY_LIMIT)
    .map(toFeaturedMember);

  return (
    <FeaturedMembersShell title={t("Home.featuredMembers")}>
      {members.length === 0 ? (
        <div className="rounded-xl bg-[#eef3fb] px-5 py-10 text-center text-sm text-[#7f8eab]">
          {t("Common.noData")}
        </div>
      ) : (
        <MembersSwiper members={members} />
      )}
    </FeaturedMembersShell>
  );
}
