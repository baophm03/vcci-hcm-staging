import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Suspense, use } from "react";
import { FeaturedNews, FeaturedNewsSkeleton } from "./components/featured-news";
import { Advertisements } from "./components/advertisements";
import { HorizontalAdBanner } from "./components/horizontal-ad-banner";
import { News, NewsSkeleton } from "./components/news";
import { Events, EventsSkeleton } from "./components/events";
import { BusinessOpportunities, BusinessOpportunitiesSkeleton } from "./components/business-opportunities";
import { PolicyAndLaws, PolicyAndLawsSkeleton } from "./components/policies-and-laws";
import { EventsCalendar } from "@/components/base/events-calendar";
import { Banner, BannerSkeleton } from "./components/banner";
import { FeaturedMembers, FeaturedMembersSkeleton } from "./components/featured-members";
import { MemberConnection, MemberConnectionSkeleton } from "./components/member-connection";
import { Videos, VideosSkeleton } from "./components/videos";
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
        <Suspense fallback={<FeaturedNewsSkeleton />}>
          <FeaturedNews />
        </Suspense>

        <section className="flex flex-col xl:flex-row pb-8 gap-5 mb-0">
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
          <EventsCalendar />
        </section >

        <div className="flex flex-col lg:flex-row gap-5" >
          <div className="flex flex-col flex-1">
            <section className="flex flex-col xl:flex-row gap-5">
              <div className="flex flex-col md:flex-row gap-5 pt-8 flex-1 order-2 xl:order-1">
                <Suspense fallback={<BusinessOpportunitiesSkeleton />}>
                  <BusinessOpportunities />
                </Suspense>
                <Suspense fallback={<PolicyAndLawsSkeleton />}>
                  <PolicyAndLaws />
                </Suspense>
              </div>
              <Advertisements count={2} startIndex={3} />
            </section>
          </div>
        </div >

        <section className="flex flex-col gap-5 pb-8 xl:flex-row xl:items-stretch">
          <Suspense fallback={<FeaturedMembersSkeleton />}>
            <FeaturedMembers />
          </Suspense>
          <Suspense fallback={<MemberConnectionSkeleton />}>
            <MemberConnection />
          </Suspense>
        </section>
        <section className="flex flex-col gap-6 pb-10 xl:grid xl:grid-cols-[minmax(0,1fr)_43%] xl:grid-rows-[auto_1fr] xl:gap-x-6 xl:gap-y-5">
          <Suspense fallback={<VideosSkeleton />}>
            <Videos />
          </Suspense>
          <Suspense fallback={<PartnersSkeleton />}>
            <Partners />
          </Suspense>
        </section>
      </div>
    </div>
  );
}
