import { cache } from "react";
import { getApiV10HeaderConfig } from "@/api/vcci-news/endpoints/header-config";
import type { HeaderConfig } from "@/api/vcci-news/models/headerConfig";

/** Danh mục menu: dùng ở layout (menu header) và [...slug] (menu con) → cache để mỗi request chỉ gọi 1 lần. */
export const loadHeaderConfigRows = cache(async () => {
  const response = await getApiV10HeaderConfig({
    page: 1,
    pageSize: 200,
    sortField: "sort_order",
    sortOrder: "asc",
  }).catch(() => null);
  return response ? ((response.responseData?.rows ?? []) as HeaderConfig[]) : null;
});
