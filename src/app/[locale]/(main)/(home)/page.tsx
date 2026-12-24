import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Suspense, use } from "react";
import { Advertisements } from "./components/advertisements";
import { HorizontalAdBanner } from "./components/horizontal-ad-banner";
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
      <div className="container mx-auto px-3 sm:px-6 lg:px-10 space-y-6">
        <section className="flex flex-col xl:flex-row py-8 gap-5">
          <Suspense fallback={<NewsSkeleton />}>
            <News />
          </Suspense>
          <Advertisements count={3} startIndex={0} />
        </section >

        <HorizontalAdBanner index={0} count={1} />

        <section className="flex flex-col gap-5 xl:flex-row xl:items-stretch" >
          <Suspense fallback={<EventsSkeleton />}>
            <Events />
          </Suspense>
          <Suspense fallback={<TrainingEventsSkeleton />}>
            <TrainingEvents />
          </Suspense>
        </section >

        <section className="flex flex-col gap-5 pt-8 md:flex-row">
          <Suspense fallback={<BusinessOpportunitiesSkeleton />}>
            <BusinessOpportunities />
          </Suspense>
          <Suspense fallback={<PolicyAndLawsSkeleton />}>
            <PolicyAndLaws />
          </Suspense>
        </section>

        <section className="grid grid-cols-1 gap-5 pb-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <Suspense fallback={<FeaturedMembersSkeleton />}>
            <FeaturedMembers />
          </Suspense>
          <Suspense fallback={<MemberConnectionSkeleton />}>
            <MemberConnection />
          </Suspense>
        </section>
        <section className="pb-10">
          <Suspense fallback={<PartnersSkeleton />}>
            <Partners />
          </Suspense>
        </section>
      </div>
    </div>
  );
}
