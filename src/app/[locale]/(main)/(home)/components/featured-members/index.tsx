import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getOrganizations } from "@/api/vcci-hcm/endpoints/organizations";
import type { Organization } from "@/api/vcci-hcm/models";
import memberImages from "@/constants/memberImages";
import { MOCK_FEATURED_MEMBERS_RESPONSE } from "@/mockdata/bff-fallback";
import { ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { MembersSwiper } from "./components/members-swiper";

const VCCI_HCM_SITE_URL = "https://vccihcm.vn";
const FEATURED_MEMBER_MORE_URL =
  `${VCCI_HCM_SITE_URL}/giao-thuong-b2b?filters=users.status_id+%3D%3D+36ca1cc5-7b6e-4f9f-b973-69c5207deb62&sortField=created_at&sortOrder=ASC`;

const MOCK_FEATURED_MEMBER_ROWS =
  MOCK_FEATURED_MEMBERS_RESPONSE.responseData?.rows as unknown as Organization[] ?? [];

const resolveMemberImage = (avatar: string | null | undefined, index: number) => {
  if (avatar?.startsWith("http://") || avatar?.startsWith("https://")) {
    return avatar;
  }

  if (avatar?.startsWith("/")) {
    return `${VCCI_HCM_SITE_URL}${avatar}`;
  }

  return memberImages[index % memberImages.length] ?? "/img-error.png";
};

const getMemberDetailUrl = (orgLink: string | null | undefined) => {
  if (orgLink) {
    return `${VCCI_HCM_SITE_URL}/giao-thuong-b2b/doanh-nghiep/${orgLink}`;
  }
  return null;
};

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
          href={FEATURED_MEMBER_MORE_URL}
          target="_blank"
          rel="noreferrer"
          className="text-[#1e2f5e] transition-colors hover:text-[#20449a]"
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
  const response = await getOrganizations({
    filters: "users.status_id==36ca1cc5-7b6e-4f9f-b973-69c5207deb62",
    pageSize: "12",
    sortField: "created_at",
    sortOrder: "DESC",
  }).catch(() => null);

  const rows = (response?.responseData?.rows ?? []) as Organization[];
  const displayMembers = (rows.length > 0 ? rows : MOCK_FEATURED_MEMBER_ROWS).slice(0, 9).map((member, index) => ({
    id: String(member.id),
    name: member.name ?? "",
    image: resolveMemberImage(member.avatar, index),
    detailUrl: getMemberDetailUrl(member.org_link),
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
