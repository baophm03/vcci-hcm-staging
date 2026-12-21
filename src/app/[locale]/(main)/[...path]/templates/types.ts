export type HeaderConfigRouteItem = {
  id: string;
  name: string;
  name_en?: string | null;
  url: string;
  parent_id: string | null;
  sort_order: number | null;
};

export type HeaderSubMenuItem = {
  id: string;
  name: string;
  url: string;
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
