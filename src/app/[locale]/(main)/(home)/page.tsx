import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Suspense, use } from "react";
import { Advertisements, AdvertisementsSkeleton } from "./components/advertisements";
import { HorizontalAdBanner, HorizontalAdBannerSkeleton } from "./components/horizontal-ad-banner";
import { News, NewsSkeleton } from "./components/news";
import {
  Events,
  EventsSkeleton,
  TrainingEvents,
  TrainingEventsSkeleton,
} from "./components/events";
import { BusinessOpportunities, BusinessOpportunitiesSkeleton } from "./components/business-opportunities";
import { PolicyAndLaws, PolicyAndLawsSkeleton } from "./components/policies-and-laws";
import { Banner, BannerSkeleton } from "./components/banner";
import { FeaturedMembers, FeaturedMembersSkeleton } from "./components/featured-members";
import { MemberConnection, MemberConnectionSkeleton } from "./components/member-connection";
import { CapacityBuilding, CapacityBuildingSkeleton } from "./components/capacity-building";
import { Partners, PartnersSkeleton } from "./components/partners";

export const revalidate = 60;

export default function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("Home");

  return (
    <div>
      <h1 className="sr-only">
        {t("siteTitle")}
      </h1>
      <Suspense fallback={<BannerSkeleton />}>
        <Banner />
      </Suspense>
      <div className="container mx-auto flex flex-col gap-10 px-3 py-10 sm:px-6 md:gap-14 md:py-14 lg:px-10">
        <section className="flex flex-col gap-5 xl:flex-row">
          <Suspense fallback={<NewsSkeleton />}>
            <News />
          </Suspense>
          <Suspense fallback={<AdvertisementsSkeleton count={3} />}>
            <Advertisements count={3} startIndex={0} />
          </Suspense>
        </section >

        <Suspense fallback={<HorizontalAdBannerSkeleton />}>
          <HorizontalAdBanner index={0} count={1} />
        </Suspense>

        <section className="flex flex-col gap-10 md:gap-14 xl:flex-row xl:items-stretch xl:gap-5" >
          <Suspense fallback={<EventsSkeleton />}>
            <Events />
          </Suspense>
          <Suspense fallback={<TrainingEventsSkeleton />}>
            <TrainingEvents />
          </Suspense>
        </section >

        <Suspense fallback={<CapacityBuildingSkeleton />}>
          <CapacityBuilding />
        </Suspense>

        <section className="flex flex-col gap-10 md:flex-row md:gap-5">
          <Suspense fallback={<BusinessOpportunitiesSkeleton />}>
            <BusinessOpportunities />
          </Suspense>
          <Suspense fallback={<PolicyAndLawsSkeleton />}>
            <PolicyAndLaws />
          </Suspense>
        </section>

        <section className="grid grid-cols-1 gap-10 md:gap-14 lg:grid-cols-2 lg:gap-5">
          <Suspense fallback={<FeaturedMembersSkeleton />}>
            <FeaturedMembers />
          </Suspense>
          <Suspense fallback={<MemberConnectionSkeleton />}>
            <MemberConnection />
          </Suspense>
        </section>
        <section>
          <Suspense fallback={<PartnersSkeleton />}>
            <Partners />
          </Suspense>
        </section>
      </div>
    </div>
  );
}
