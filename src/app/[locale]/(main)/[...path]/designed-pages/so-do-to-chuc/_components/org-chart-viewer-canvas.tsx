"use client";

import "@xyflow/react/dist/style.css";

import {
	ReactFlow,
	ReactFlowProvider,
	useReactFlow,
	useUpdateNodeInternals,
	type Edge,
	type NodeTypes,
} from "@xyflow/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Maximize2 } from "lucide-react";
import { OrgCardNode } from "@/components/org-chart/OrgCardNode";
import { OrgLineNode } from "@/components/org-chart/OrgLineNode";
import {
	normalizeOrgChartDocument,
	ORG_EDGE_COLOR,
	ORG_EDGE_WIDTH,
	type OrgCardNodeType,
	type OrgChartDocument,
	type OrgLineNodeType,
} from "@/components/org-chart/types";

const nodeTypes: NodeTypes = { "org-card": OrgCardNode, "org-line": OrgLineNode };

const toEdge = (edge: Edge): Edge => ({
	...edge,
	type: edge.type ?? "smoothstep",
	style: edge.style ?? { stroke: ORG_EDGE_COLOR, strokeWidth: ORG_EDGE_WIDTH },
});

function ViewerInner({ document }: { document: OrgChartDocument }) {
	const { fitView } = useReactFlow();
	const updateNodeInternals = useUpdateNodeInternals();
	const normalized = useMemo(() => normalizeOrgChartDocument(document), [document]);
	const [assetsReady, setAssetsReady] = useState(false);

	useEffect(() => {
		let cancelled = false;

		const remeasure = () => {
			if (cancelled) return;
			setAssetsReady(true);
			const cardIds = (normalized?.nodes ?? [])
				.filter((n) => n.type === "org-card")
				.map((n) => n.id);
			cardIds.forEach((id) => updateNodeInternals(id));
			requestAnimationFrame(() => {
				void fitView({ duration: 0, padding: 0.15 });
			});
		};

		const fontsReady =
			typeof window !== "undefined" && window.document.fonts
				? window.document.fonts.ready.then(() => undefined)
				: Promise.resolve();

		const imagesReady = Promise.allSettled(
			Array.from(window.document.querySelectorAll<HTMLElement>(".react-flow__node img")).map(
				(img) =>
					img instanceof HTMLImageElement && !img.complete
						? new Promise<void>((resolve) => {
								img.addEventListener("load", () => resolve(), { once: true });
								img.addEventListener("error", () => resolve(), { once: true });
							})
						: Promise.resolve(),
			),
		);

		Promise.all([fontsReady, imagesReady])
			.then(() => new Promise((resolve) => requestAnimationFrame(() => resolve(null))))
			.then(() => new Promise((resolve) => setTimeout(resolve, 50)))
			.then(remeasure);

		return () => {
			cancelled = true;
		};
	}, [normalized, updateNodeInternals, fitView]);

	const handleZoomToFit = useCallback(() => {
		void fitView({ duration: 200 });
	}, [fitView]);

	return (
		<div className="relative h-full w-full">
			<ReactFlow
				nodes={(normalized?.nodes ?? []) as (OrgCardNodeType | OrgLineNodeType)[]}
				edges={(normalized?.edges ?? []).map(toEdge)}
				nodeTypes={nodeTypes}
				nodesDraggable={false}
				nodesConnectable={false}
				nodesFocusable={false}
				edgesFocusable={false}
				elementsSelectable={false}
				deleteKeyCode={null}
				fitView
				fitViewOptions={{ padding: 0.15 }}
				minZoom={0.1}
				style={{ visibility: assetsReady ? "visible" : "hidden" }}
				proOptions={{ hideAttribution: false }}
			/>
			{assetsReady ? (
				<button
					type="button"
					onClick={handleZoomToFit}
					className="absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-md border border-[#e1e7ed] bg-white px-3 py-1.5 text-xs font-medium text-[#20364b] shadow-sm hover:bg-slate-50"
					aria-label="Hiển thị toàn bộ sơ đồ"
				>
					<Maximize2 className="h-3.5 w-3.5" />
					Vừa khung
				</button>
			) : null}
		</div>
	);
}

export function OrgChartViewerCanvas({
	document,
}: {
	document: { version: number; nodes: unknown[]; edges: unknown[] };
}) {
	return (
		<div className="h-full w-full">
			<ReactFlowProvider>
				<ViewerInner document={document as OrgChartDocument} />
			</ReactFlowProvider>
		</div>
	);
}

export default OrgChartViewerCanvas;
