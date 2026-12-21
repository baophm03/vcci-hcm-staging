import ListCategory from "@/components/base/list-category";
import { getApiV10OrgChart } from "@/api/vcci-news/endpoints/org-chart";
import { buildDynamicCategoryMenu } from "../../templates/helpers";
import type { DynamicCategoryRouteItem } from "../../templates/types";
import { OrgChartViewer } from "./_components/org-chart-viewer";

const CHART_SLUG = "so-do-to-chuc";

type SoDoToChucProps = {
	category: DynamicCategoryRouteItem | null;
	allCategories: DynamicCategoryRouteItem[];
};

/**
 * Trang xem sơ đồ tổ chức (/so-do-to-chuc).
 * Dữ liệu là document v2 ({ version, nodes, edges }) lưu trong bảng org_charts
 * (bản đã xuất bản), được vẽ/sửa ở /admin/so-do-to-chuc. Viewer chỉ đọc:
 * pan/zoom tự do, không chỉnh sửa được nội dung.
 */
export default async function SoDoToChuc({ category, allCategories }: SoDoToChucProps) {
	const categoryMenu = category ? buildDynamicCategoryMenu(category, allCategories) : [];

	const data = await getApiV10OrgChart({ slug: CHART_SLUG }).catch(() => null);
	const document = (data?.responseData?.published_snapshot ?? null) as
		| { version: number; nodes: unknown[]; edges: unknown[] }
		| null;

	return (
		<div className="min-h-screen bg-white">
			{categoryMenu.length ? <ListCategory categories={categoryMenu} /> : null}

			<div className="container mx-auto px-4 py-6 sm:px-6 lg:px-10 lg:pb-10">
				<section>
					<div className="overflow-hidden rounded-sm border border-[#e1e7ed] bg-[#f7f9fb]">
						{!document ? (
							<div className="flex min-h-[480px] items-center justify-center px-6 text-center text-sm text-slate-500">
								Sơ đồ tổ chức đang được cập nhật. Vui lòng quay lại sau.
							</div>
						) : (
							<div className="h-[calc(100vh-220px)] min-h-[480px] w-full" aria-label="Sơ đồ tổ chức VCCI-HCM">
								<OrgChartViewer document={document} />
							</div>
						)}
					</div>
				</section>
			</div>
		</div>
	);
}
