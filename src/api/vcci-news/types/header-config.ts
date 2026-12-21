export interface HeaderConfigItem {
  id: string;
  name: string;
  name_en?: string | null;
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

export interface HeaderConfigTreeItem extends HeaderConfigItem {
  children: HeaderConfigTreeItem[];
}

export interface HeaderArticleCategoryOption {
  id: string;
  name: string;
}
