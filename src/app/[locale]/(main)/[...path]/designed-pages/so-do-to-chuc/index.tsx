import { Suspense } from "react";
import HeaderSubMenu from "@/components/base/header-sub-menu";
import { getApiV10OrgChart } from "@/api/vcci-news/endpoints/org-chart";
import { buildHeaderSubMenu } from "@/lib/utils/header-menu";
import type { HeaderConfigRouteItem } from "@/api/vcci-news/types/route";
import { OrgChartViewer } from "./_components/org-chart-viewer";
import { BlocksSkeleton } from "@/components/shared/skeletons";

const CHART_SLUG = "so-do-to-chuc";

type SoDoToChucProps = {
	headerItem: HeaderConfigRouteItem | null;
	headerItems: HeaderConfigRouteItem[];
};

export default function SoDoToChuc({ headerItem, headerItems }: SoDoToChucProps) {
	const headerSubMenu = headerItem ? buildHeaderSubMenu(headerItem, headerItems) : [];

	return (
		<div className="min-h-screen bg-white">
			{headerSubMenu.length ? <HeaderSubMenu items={headerSubMenu} /> : null}

			<div className="container mx-auto px-4 py-6 sm:px-6 lg:px-10 lg:pb-10">
				<section>
					<div className="overflow-hidden rounded-sm border border-[#e1e7ed] bg-[#f7f9fb]">
						<Suspense fallback={<BlocksSkeleton itemClassName="h-[calc(100vh-220px)] min-h-[480px] rounded-sm" />}>
							<OrgChart />
						</Suspense>
					</div>
				</section>
			</div>
		</div>
	);
}

async function OrgChart() {
	const data = await getApiV10OrgChart({ slug: CHART_SLUG }).catch(() => null);
	const document = (data?.responseData?.published_snapshot ?? null) as
		| { version: number; nodes: unknown[]; edges: unknown[] }
		| null;

	return !document ? (
		<div className="flex min-h-[480px] items-center justify-center px-6 text-center text-sm text-slate-500">
			Sơ đồ tổ chức đang được cập nhật. Vui lòng quay lại sau.
		</div>
	) : (
		<div className="h-[calc(100vh-220px)] min-h-[480px] w-full" aria-label="Sơ đồ tổ chức VCCI-HCM">
			<OrgChartViewer document={document} />
		</div>
	);
}
