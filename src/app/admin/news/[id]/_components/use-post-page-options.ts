import { useMemo } from "react";
import type { PageConfig } from "@/api/vcci-news/models/pageConfig";
import type { PageConfigContentType } from "@/api/vcci-news/models/pageConfigContentType";
import { usePageConfigOptions } from "../../../page-config/_components/use-page-config-options";

export const hasEventPage = (pageIds: string[], allPages: PageConfig[]) =>
  allPages.some((page) => page.content_type === "event" && pageIds.includes(page.id));

export function usePostPageOptions(contentType: PageConfigContentType, selectedIds: string[]) {
  const { options: allPages, isLoading } = usePageConfigOptions();

  const options = useMemo(() => {
    const sameType = allPages.filter((page) => page.content_type === contentType);
    const ids = new Set(sameType.map((page) => page.id));
    return [...sameType, ...allPages.filter((page) => selectedIds.includes(page.id) && !ids.has(page.id))];
  }, [allPages, contentType, selectedIds]);

  return { options, allPages, isLoading };
}
