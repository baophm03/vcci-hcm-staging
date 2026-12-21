import { cache } from "react";
import { getApiV10Category } from "@/api/vcci-news/endpoints/category";
import type { Category } from "@/api/vcci-news/models/category";

/** Danh mục menu: dùng ở layout (menu header) và [...slug] (menu con) → cache để mỗi request chỉ gọi 1 lần. */
export const loadCategoryRows = cache(async () => {
  const response = await getApiV10Category({
    page: 1,
    pageSize: 200,
    sortField: "sort_order",
    sortOrder: "asc",
  }).catch(() => null);
  return response ? ((response.responseData?.rows ?? []) as Category[]) : null;
});
