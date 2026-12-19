import { useMemo } from "react";
import { useGetApiV10PageConfig } from "@/api/vcci-news/endpoints/page-config";
import type { PageConfig } from "./types";

/** Toàn bộ trang (dùng cho picker/filter trong màn quản lý bài viết). */
export function usePageConfigOptions() {
  const query = useGetApiV10PageConfig({
    page: 1,
    pageSize: 1000,
    sortField: "path",
    sortOrder: "asc",
  });

  const options = useMemo(
    () => (query.data?.responseData?.rows ?? []) as PageConfig[],
    [query.data],
  );

  return { options, isLoading: query.isLoading };
}
