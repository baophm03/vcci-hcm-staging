export type DynamicCategoryRouteItem = {
  id: string;
  name: string;
  name_en?: string | null;
  slug: string;
  url: string;
  parent_id: string | null;
  sort_order: number | null;
};

export type DynamicCategoryMenuItem = {
  id: string;
  name: string;
  static_link: string;
};

export type DynamicPageConfigType = "designed" | "information" | "news";

export type DynamicPageConfigRouteItem = {
  id: string;
  name: string;
  name_en?: string | null;
  path: string;
  type: DynamicPageConfigType;
  description?: string | null;
  description_en?: string | null;
};
