export type DynamicCategoryType = "category" | "page" | "news";

export type DynamicCategoryRouteItem = {
  id: string;
  name: string;
  name_en?: string | null;
  slug: string;
  url: string;
  type: DynamicCategoryType;
  parent_id: string | null;
  sort_order: number | null;
};

export type DynamicCategoryMenuItem = {
  id: string;
  name: string;
  static_link: string;
};

export type DynamicPageConfigType = "designed" | "content";

export type DynamicPageConfigRouteItem = {
  id: string;
  name: string;
  name_en?: string | null;
  path: string;
  type: DynamicPageConfigType;
  description?: string | null;
  description_en?: string | null;
};
