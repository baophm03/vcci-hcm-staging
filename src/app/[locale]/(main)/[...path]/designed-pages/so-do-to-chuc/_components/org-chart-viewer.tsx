"use client";

import dynamic from "next/dynamic";
import { Spinner } from "@/components/ui";

export const OrgChartViewer = dynamic(
	() => import("./org-chart-viewer-canvas").then((m) => m.OrgChartViewerCanvas),
	{
		ssr: false,
		loading: () => (
			<div className="flex min-h-[480px] items-center justify-center">
				<Spinner />
			</div>
		),
	},
);
