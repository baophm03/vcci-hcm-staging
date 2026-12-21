export interface HeaderCategoryItem {
  id: string;
  name: string;
  name_en?: string | null;
  slug: string;
  url?: string | null;
  sort_order: number;
  is_article?: boolean;
  parent_id: string | null;
  level: number;
  category_ids?: string[];
  tagsearch_values?: string[];
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface HeaderCategoryTreeItem extends HeaderCategoryItem {
  children: HeaderCategoryTreeItem[];
}

export interface HeaderArticleCategoryOption {
  id: string;
  name: string;
}
