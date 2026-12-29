import { getLocale } from "next-intl/server";
import { withPostLanguage } from "@/lib/i18n/localize";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getApiV10Post } from "@/api/vcci-news/endpoints/post";
import type { RawEventCalendarPost } from "@/api/vcci-news/types/post-raw";
import type { PagedResult } from "@/api/vcci-news/types/paged-result";
import { resolvePostThumbnail } from "@/lib/utils/post";
import { postPath } from "@/lib/utils/route-path";
import { ChevronRight } from "lucide-react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { toVnDate } from "../../../[...path]/templates/news-page/event-listing";

const SU_KIEN_CATEGORY_ID = "b85f6710-bcbc-4c0b-8b3a-09fff0e5e51a";
const DAO_TAO_CATEGORY_ID = "36df7021-9a74-43d6-9084-0d5ed347b7f4";
const EVENT_SECTION_LINK = "/hoat-dong/su-kien";
const TRAINING_SECTION_LINK = "/hoat-dong/dao-tao";
const DISPLAY_SIZE = 2;

type SectionTitleKey = "upcomingEvents" | "trainingSchedule";
type SectionEmptyKey = "noUpcomingEvents" | "noTrainingSchedule";

type SectionTheme = {
  panel: string;
  title: string;
  underline: string;
  arrow: string;
  empty: string;
  date: string;
};

const BLUE_THEME: SectionTheme = {
  panel: "bg-linear-to-br from-[#14488f] to-[#2d67bf]",
  title: "text-white",
  underline: "bg-[#f7b500]",
  arrow: "text-[#ffd34f] hover:text-white",
  empty: "text-white/85",
  date: "bg-[#f7b500] text-[#15357a]",
};

const YELLOW_THEME: SectionTheme = {
  panel: "bg-[#f7b500]",
  title: "text-[#20449a]",
  underline: "bg-white",
  arrow: "text-[#20449a] hover:text-white",
  empty: "text-[#1e2f5e]",
  date: "bg-[#20449a] text-white",
};

type EventSectionConfig = {
  categoryId: string;
  titleKey: SectionTitleKey;
  emptyKey: SectionEmptyKey;
  link: string;
  theme: SectionTheme;
};

const EVENT_SECTION: EventSectionConfig = {
  categoryId: SU_KIEN_CATEGORY_ID,
  titleKey: "upcomingEvents",
  emptyKey: "noUpcomingEvents",
  link: EVENT_SECTION_LINK,
  theme: BLUE_THEME,
};

const TRAINING_SECTION: EventSectionConfig = {
  categoryId: DAO_TAO_CATEGORY_ID,
  titleKey: "trainingSchedule",
  emptyKey: "noTrainingSchedule",
  link: TRAINING_SECTION_LINK,
  theme: YELLOW_THEME,
};

/**
 * Sắp diễn ra: từ hôm nay trở đi, gần nhất trước.
 * Đang diễn ra: đã bắt đầu nhưng chưa kết thúc, mới bắt đầu trước. Tính theo ngày ở Việt Nam.
 */
const buildSectionParams = (categoryId: string, period: "upcoming" | "ongoing") => {
  const today = `${toVnDate(Date.now())}T00:00:00+07:00`;
  return {
    page: 1,
    pageSize: DISPLAY_SIZE,
    sortField: "started_at",
    sortOrder: period === "upcoming" ? ("asc" as const) : ("desc" as const),
    priorityFeatured: false,
    filters: [
      `page_config.id==${categoryId}`,
      "is_hidden==false",
      "is_active==true",
      "type==news",
      ...(period === "upcoming" ? [`started_at>=${today}`] : [`started_at<${today}`, `ended_at>=${today}`]),
    ].join(","),
  };
};

type EventItem = {
  id: string;
  title: string;
  path: string;
  startedAt: string;
  dateLabel: string;
  thumbnail: { url: string; alt: string };
};

const formatDate = (value: string) => toVnDate(value).split("-").reverse().join("/");

const toEventItem = (post: RawEventCalendarPost, showEndDate: boolean): EventItem => {
  const title = String(post.title ?? "").trim();
  const startedAt = String(post.started_at ?? "");
  const dates = [startedAt, showEndDate ? String(post.ended_at ?? "") : ""].filter(Boolean).map(formatDate);

  return {
    id: String(post.id ?? ""),
    title,
    path: postPath(post.slug),
    startedAt,
    dateLabel: dates.join(" - "),
    thumbnail: { url: resolvePostThumbnail(post), alt: title },
  };
};

const fetchPeriod = async (locale: string, categoryId: string, period: "upcoming" | "ongoing") => {
  const response = await getApiV10Post(withPostLanguage(buildSectionParams(categoryId, period), locale));
  const rows = (response as PagedResult<RawEventCalendarPost> | undefined)?.responseData?.rows ?? [];
  return rows.map((post) => toEventItem(post, period === "ongoing"));
};

/** Ưu tiên bài sắp diễn ra; thiếu thì bù bằng bài đang diễn ra. Không lấy bài đã kết thúc. */
const fetchSectionPosts = async (locale: string, section: EventSectionConfig): Promise<EventItem[]> => {
  try {
    const upcoming = await fetchPeriod(locale, section.categoryId, "upcoming");
    if (upcoming.length >= DISPLAY_SIZE) return upcoming;
    const ongoing = await fetchPeriod(locale, section.categoryId, "ongoing");
    return [...upcoming, ...ongoing].slice(0, DISPLAY_SIZE);
  } catch (error) {
    console.warn(`[${section.titleKey}] CMS unavailable`, error);
    return [];
  }
};

function EventSectionSkeleton({ section }: { section: EventSectionConfig }) {
  const t = useTranslations("Home");
  const { theme, titleKey } = section;
  return (
    <div className={`min-w-0 flex-1 rounded-xl p-4 md:p-5 ${theme.panel}`}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className={`client-section-title uppercase ${theme.title}`}>
            {t(titleKey)}
          </h2>
          <div className={`mt-2.5 h-[4px] w-[60px] rounded-full ${theme.underline}`} />
        </div>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <div
            key={`events-skeleton-${index}`}
            className="flex h-full flex-col overflow-hidden rounded-xl bg-white text-[#20408f]"
          >
            <div className="aspect-[3/2] animate-pulse bg-[#d7e3f9]" />
            <div className="space-y-2 p-3 pt-2.5">
              <div className="h-5 w-5/6 animate-pulse rounded bg-[#e7eefb]" />
              <div className="h-7 w-28 animate-pulse rounded-full bg-[#e7eefb]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EventsSkeleton() {
  return <EventSectionSkeleton section={EVENT_SECTION} />;
}

export function TrainingEventsSkeleton() {
  return <EventSectionSkeleton section={TRAINING_SECTION} />;
}

async function EventSection({ section }: { section: EventSectionConfig }) {
  const t = await getTranslations("Home");
  const { theme } = section;
  const posts = await fetchSectionPosts(await getLocale(), section);

  return (
    <div className={`min-w-0 flex-1 rounded-xl p-4 md:p-5 ${theme.panel}`}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className={`client-section-title uppercase ${theme.title}`}>
            {t(section.titleKey)}
          </h2>
          <div className={`mt-2.5 h-[4px] w-[60px] rounded-full ${theme.underline}`} />
        </div>

        <Link
          href={section.link}
          aria-label={t(section.titleKey)}
          className={`transition-colors ${theme.arrow}`}
        >
          <ChevronRight aria-hidden="true" className="h-5 w-5" />
        </Link>
      </div>

      {posts.length === 0 ? (
        <p className={`py-10 text-center text-sm ${theme.empty}`}>{t(section.emptyKey)}</p>
      ) : (
        <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2">
          {posts.map((item) => (
            <Link
              key={item.id}
              href={item.path}
              className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-xl bg-white text-[#20408f]"
            >
              <div className="aspect-[3/2] overflow-hidden">
                <Image
                  src={item.thumbnail.url}
                  alt={item.thumbnail.alt}
                  width={720}
                  height={480}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col p-3 pt-2.5">
                <h3 className="text-[13px] font-bold uppercase leading-[1.28] text-[#22459b] line-clamp-2 transition-colors duration-200 group-hover:text-[#f7b500] md:text-[14px]">
                  {item.title}
                </h3>
                <div className="mt-auto flex pt-2.5">
                  <time
                    dateTime={item.startedAt}
                    className={`rounded-full px-3 py-1 text-[13px] font-bold ${theme.date}`}
                  >
                    {item.dateLabel}
                  </time>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function Events() {
  return <EventSection section={EVENT_SECTION} />;
}

export function TrainingEvents() {
  return <EventSection section={TRAINING_SECTION} />;
}
