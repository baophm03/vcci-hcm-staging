import { getLocale } from "next-intl/server";
import { withPostLanguage } from "@/lib/i18n/localize";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getApiV10Post } from "@/api/vcci-news/endpoints/post";
import type { RawEventCalendarPost } from "@/api/vcci-news/types/post-raw";
import type { PagedResult } from "@/api/vcci-news/types/paged-result";
import { resolvePostThumbnail } from "@/lib/utils/post";
import { postPath } from "@/lib/utils/route-path";
import { MOCK_HOME_POSTS } from "@/mockdata/home-posts";
import dayjs from "dayjs";
import { ChevronRight } from "lucide-react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { getFallbackImage } from "@/lib/utils/fallback-image";

const SU_KIEN_CATEGORY_ID = "b85f6710-bcbc-4c0b-8b3a-09fff0e5e51a";
const DAO_TAO_CATEGORY_ID = "36df7021-9a74-43d6-9084-0d5ed347b7f4";
const EVENT_SECTION_LINK_FALLBACK = "/hoat-dong/su-kien";
const TRAINING_SECTION_LINK_FALLBACK = "/hoat-dong/dao-tao";
const DISPLAY_SIZE = 2;
const FETCH_SIZE = 15;

type SectionTitleKey = "upcomingEvents" | "trainingSchedule";

type EventSectionConfig = {
  categoryId: string;
  titleKey: SectionTitleKey;
  fallbackPath: string;
};

const EVENT_SECTION: EventSectionConfig = {
  categoryId: SU_KIEN_CATEGORY_ID,
  titleKey: "upcomingEvents",
  fallbackPath: EVENT_SECTION_LINK_FALLBACK,
};

const TRAINING_SECTION: EventSectionConfig = {
  categoryId: DAO_TAO_CATEGORY_ID,
  titleKey: "trainingSchedule",
  fallbackPath: TRAINING_SECTION_LINK_FALLBACK,
};

const buildSectionParams = (
  now: Date,
  categoryId: string,
  options?: { skipDateFilter?: boolean },
) => ({
  page: 1,
  pageSize: FETCH_SIZE,
  sortField: "started_at",
  sortOrder: "asc" as const,
  priorityFeatured: false,
  filters: [
    `page_config.id==${categoryId}`,
    "is_hidden==false",
    "is_active==true",
    "type==news",
    ...(options?.skipDateFilter ? [] : [`started_at>=${dayjs(now).format("YYYY-MM-DD")}`]),
  ].join(","),
});

type EventItem = {
  id: string;
  title: string;
  path: string;
  createdAt: string;
  publishedAt: string;
  startedAt: string;
  endedAt: string;
  contentText: string;
  summary: string;
  thumbnail: { url: string; alt: string } | null;
};

const eventSortDate = (item: EventItem) => {
  const value = item.startedAt || item.publishedAt || item.createdAt;
  const timestamp = dayjs(value).valueOf();
  return Number.isFinite(timestamp) ? timestamp : Number.MAX_SAFE_INTEGER;
};

const sortEventItems = (items: EventItem[]) =>
  [...items].sort((a, b) => eventSortDate(a) - eventSortDate(b));

const isUpcomingEvent = (item: EventItem, now: number) => {
  const endValue = item.endedAt || item.startedAt;
  if (!endValue) return false;
  const endAt = dayjs(endValue).valueOf();
  return Number.isFinite(endAt) && endAt >= now;
};

const pickUpcomingEvents = (items: EventItem[], now: number) => {
  const upcoming = sortEventItems(items.filter((item) => isUpcomingEvent(item, now)));
  if (upcoming.length) return upcoming.slice(0, DISPLAY_SIZE);
  return sortEventItems(items.filter((item) => !item.startedAt && !item.endedAt)).slice(0, DISPLAY_SIZE);
};

const toEventItem = (
  post: RawEventCalendarPost,
): EventItem => {
  const title = String(post.title ?? "").trim();
  const contentText = String(
    post.content_structure?.post_content?.[0]?.content ??
    post.summary ??
    post.content ??
    "",
  );
  const summary = String(post.summary ?? post.content ?? "");

  return {
    id: String(post.id ?? ""),
    title,
    path: postPath(post.slug),
    createdAt: String(post.created_at ?? ""),
    publishedAt: String(post.published_at ?? post.published_at ?? post.created_at ?? ""),
    startedAt: String(post.started_at ?? ""),
    endedAt: String(post.ended_at ?? ""),
    contentText,
    summary,
    thumbnail: { url: resolvePostThumbnail(post), alt: title },
  };
};

const resolveSectionLink = (
  posts: RawEventCalendarPost[],
  categoryId: string,
  fallbackPath: string,
) => {
  for (const post of posts) {
    const pageConfig = post.page_configs?.find((item) => item?.id === categoryId && item?.path);
    if (pageConfig?.path) return pageConfig.path;
  }
  return fallbackPath;
};

const fetchSectionPosts = async (
  locale: string,
  section: EventSectionConfig,
): Promise<{
  posts: EventItem[];
  sectionLink: string;
}> => {
  const isSectionCategory = (id?: string | null) => id === section.categoryId;

  try {
    const response = await getApiV10Post(
      withPostLanguage(buildSectionParams(new Date(), section.categoryId), locale),
    );
    const rows =
      (response as PagedResult<RawEventCalendarPost> | undefined)?.responseData?.rows ?? [];
    if (rows.length === 0) {
      const fallbackResponse = await getApiV10Post(
        withPostLanguage(
          buildSectionParams(new Date(), section.categoryId, { skipDateFilter: true }),
          locale,
        ),
      );
      const fallbackRows =
        (fallbackResponse as PagedResult<RawEventCalendarPost> | undefined)?.responseData?.rows ?? [];
      if (fallbackRows.length === 0) throw new Error("Empty rows");

      return {
        posts: pickUpcomingEvents(
          fallbackRows.map((post) => toEventItem(post)),
          Date.now(),
        ),
        sectionLink: resolveSectionLink(
          fallbackRows,
          section.categoryId,
          section.fallbackPath,
        ),
      };
    }

    return {
      posts: pickUpcomingEvents(
        rows.map((post) => toEventItem(post)),
        Date.now(),
      ),
      sectionLink: resolveSectionLink(rows, section.categoryId, section.fallbackPath),
    };
  } catch (error) {
    console.warn(`[${section.titleKey}] CMS unavailable, falling back to mock data`, error);

    const mockPosts = MOCK_HOME_POSTS.filter((item) =>
      item.page_configs.some((pageConfig) => isSectionCategory(pageConfig.id)),
    );
    const mockSectionLink =
      mockPosts
        .flatMap((item) => item.page_configs)
        .find((pageConfig) => isSectionCategory(pageConfig.id))?.path ?? section.fallbackPath;

    return {
      posts: pickUpcomingEvents(mockPosts.map((item) => ({
        id: item.id,
        title: item.title,
        path: item.path,
        createdAt: item.createdAt,
        publishedAt: item.publishedAt,
        startedAt: item.startedAt,
        endedAt: item.endedAt,
        contentText: item.contentText,
        summary: item.summary,
        thumbnail: item.thumbnail,
      })), Date.now()),
      sectionLink: mockSectionLink,
    };
  }
};

function EventSectionSkeleton({ titleKey }: { titleKey: SectionTitleKey }) {
  const t = useTranslations("Home");
  return (
    <div className="min-w-0 flex-1 rounded-[16px] bg-linear-to-br from-[#14488f] to-[#2d67bf] p-4 text-white shadow-[0_18px_38px_rgba(16,61,130,0.24)] md:p-5">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="client-section-title uppercase text-white">
            {t(titleKey)}
          </h2>
          <div className="mt-2.5 h-[4px] w-[60px] rounded-full bg-[#f7b500]" />
        </div>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <div
            key={`events-skeleton-${index}`}
            className="flex h-full flex-col overflow-hidden rounded-[14px] bg-white text-[#20408f] shadow-[0_14px_28px_rgba(10,39,95,0.12)]"
          >
            <div className="aspect-[16/9] animate-pulse bg-[#d7e3f9]" />
            <div className="space-y-2 p-3 pt-2.5">
              <div className="h-5 w-5/6 animate-pulse rounded bg-[#e7eefb]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EventsSkeleton() {
  return <EventSectionSkeleton titleKey="upcomingEvents" />;
}

export function TrainingEventsSkeleton() {
  return <EventSectionSkeleton titleKey="trainingSchedule" />;
}

async function EventSection({ section }: { section: EventSectionConfig }) {
  const t = await getTranslations("Home");
  const { posts, sectionLink } = await fetchSectionPosts(await getLocale(), section);
  const eventSlots = Array.from({ length: 2 }, (_, index) => posts[index] ?? null);
  const eventFallbacks = [getFallbackImage(0), getFallbackImage(1)];

  return (
    <div className="min-w-0 flex-1 rounded-[16px] bg-linear-to-br from-[#14488f] to-[#2d67bf] p-4 text-white shadow-[0_18px_38px_rgba(16,61,130,0.24)] md:p-5">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="client-section-title uppercase text-white">
            {t(section.titleKey)}
          </h2>
          <div className="mt-2.5 h-[4px] w-[60px] rounded-full bg-[#f7b500]" />
        </div>

        <Link
          href={sectionLink}
          className="text-[#ffd34f] transition-colors hover:text-white"
        >
          <ChevronRight className="h-5 w-5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2">
        {eventSlots.map((item, index) =>
          item ? (
            <Link
              key={item.id}
              href={item.path}
              className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-[14px] bg-white text-[#20408f] shadow-[0_14px_28px_rgba(10,39,95,0.18)]"
            >
              <div className="relative aspect-[16/9] overflow-hidden">
                <Image
                  src={item.thumbnail?.url ?? eventFallbacks[index]}
                  alt={item.thumbnail?.alt || item.title}
                  width={720}
                  height={405}
                  className="h-full w-full object-cover"
                />
                <time
                  dateTime={item.startedAt || item.publishedAt || item.createdAt}
                  className="absolute left-3 top-3 inline-flex rounded-full bg-[#f7b500] px-2.5 py-1 text-[10px] font-bold text-[#15357a]"
                >
                  {dayjs(item.startedAt || item.publishedAt || item.createdAt).format("DD/MM/YYYY")}
                </time>
              </div>

              <div className="flex flex-1 flex-col p-3 pt-2.5">
                <h3 className="text-[13px] font-bold uppercase leading-[1.28] text-[#22459b] line-clamp-2 transition-colors duration-200 group-hover:text-[#f7b500] md:text-[14px]">
                  {item.title}
                </h3>
              </div>
            </Link>
          ) : (
            <div
              key={`event-placeholder-${index}`}
              className="flex h-full flex-col overflow-hidden rounded-[14px] bg-white text-[#20408f] shadow-[0_14px_28px_rgba(10,39,95,0.12)]"
            >
              <div className="aspect-[16/9] bg-[#d7e3f9]" />
              <div className="space-y-2 p-3 pt-2.5">
                <div className="h-5 w-5/6 rounded bg-[#e7eefb]" />
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}

export function Events() {
  return <EventSection section={EVENT_SECTION} />;
}

export function TrainingEvents() {
  return <EventSection section={TRAINING_SECTION} />;
}
