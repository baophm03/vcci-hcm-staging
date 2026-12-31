import { useTranslations } from "next-intl";
import parse from "html-react-parser";
import type { DynamicPostItem } from "@/api/vcci-news/types/post";
import { footerBranches } from "@/components/layout/main/footer-branches";
import MarketTabs from "@/components/shared/market-tabs";
import PostContent from "@/components/shared/post-content";
import type { HeaderConfigRouteItem } from "@/api/vcci-news/types/route";

type BusinessSupportProps = {
  title: string;
  post: DynamicPostItem | null;
  headerItems: HeaderConfigRouteItem[];
};

/** Nội dung lấy từ bài mới nhất gắn vào trang nên cán bộ tự sửa được trong CMS. */
export default function BusinessSupport({ title, post, headerItems }: BusinessSupportProps) {
  const t = useTranslations("Market");
  const [office] = footerBranches;

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-6 sm:px-6 lg:px-10 lg:pb-10">
        <MarketTabs active="/ho-tro-doanh-nghiep" headerItems={headerItems} />
        <h1 className="text-3xl font-bold leading-tight text-[#111827] md:text-4xl">{title}</h1>
        <div className="mt-2 h-[3px] w-16 rounded-full bg-[#f5a400]" />

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <main className="min-w-0">
            {post ? (
              <>
                {post.summary ? (
                  <div className="mb-6 text-lg font-semibold leading-8 text-[#374151]">{parse(post.summary)}</div>
                ) : null}
                <PostContent post={post} />
              </>
            ) : (
              <p className="rounded-2xl border border-[#edf1f5] px-6 py-12 text-center text-gray-600">
                {t("supportUpdating")}
              </p>
            )}
          </main>

          <aside className="rounded-2xl border border-[#dce7f7] bg-[#f8fafd] p-6">
            <h2 className="text-xl font-bold text-[#1f2a44]">{t("contactTitle")}</h2>
            <p className="mt-2 leading-7 text-[#5b6880]">{t("contactText")}</p>
            <address className="mt-4 space-y-2 not-italic leading-7 text-[#374151]">
              <p>{office.address}</p>
              {office.telephone ? (
                <p>
                  Tel:{" "}
                  <a href={`tel:${office.telephone.replace(/\s/g, "")}`} className="text-[#14519f] hover:underline">
                    {office.telephone}
                  </a>
                </p>
              ) : null}
              <p className="break-words">
                Email:{" "}
                <a href={`mailto:${office.email}`} className="text-[#14519f] hover:underline">
                  {office.email}
                </a>
              </p>
            </address>
          </aside>
        </div>
      </div>
    </div>
  );
}
