"use client";

import type {
  HeaderConfigItem,
  HeaderConfigTreeItem,
  HeaderArticleCategoryOption,
} from "@/api/vcci-news/types/header-config";

export type {
  HeaderConfigItem,
  HeaderConfigTreeItem,
  HeaderArticleCategoryOption,
} from "@/api/vcci-news/types/header-config";

export const HEADER_CONFIG_STORAGE_KEY = "vcci-news.header-config.data.v1";

export const headerConfigSeed: HeaderConfigItem[] = [
  {
    id: "root-home",
    name: "Trang chủ",
    url: "/",
    sort_order: 1,
    is_article: false,
    parent_id: null,
    level: 1,
    category_ids: [],
    tagsearch_values: [],
    description: "Trang gốc của website",
  },
  {
    id: "intro",
    name: "Giới thiệu",
    url: "/gioi-thieu",
    sort_order: 2,
    is_article: false,
    parent_id: null,
    level: 1,
    category_ids: [],
    tagsearch_values: [],
    description: "Nhóm nội dung giới thiệu",
  },
  {
    id: "intro-about",
    name: "Về VCCI News",
    url: "/gioi-thieu/ve-vcci-news",
    sort_order: 1,
    is_article: false,
    parent_id: "intro",
    level: 2,
    category_ids: [],
    tagsearch_values: [],
    description: "Trang nội dung giới thiệu hệ thống",
  },
  {
    id: "intro-org",
    name: "Cơ cấu tổ chức",
    url: "/gioi-thieu/co-cau-to-chuc",
    sort_order: 2,
    is_article: false,
    parent_id: "intro",
    level: 2,
    category_ids: [],
    tagsearch_values: [],
    description: "Trang thông tin cơ cấu tổ chức",
  },
  {
    id: "activity",
    name: "Hoạt động",
    url: "/hoat-dong",
    sort_order: 3,
    is_article: false,
    parent_id: null,
    level: 1,
    category_ids: [],
    tagsearch_values: [],
    description: "Nhóm nội dung tin tức và hoạt động",
  },
  {
    id: "activity-news",
    name: "Tin tức",
    url: "/hoat-dong/tin-tuc",
    sort_order: 1,
    is_article: true,
    parent_id: "activity",
    level: 2,
    category_ids: ["cat-news", "cat-activity"],
    tagsearch_values: [
      "Doanh nghiệp hội viên",
      "Xúc tiến thương mại",
      "Chuyển đổi số",
    ],
    description: "Danh mục tin tức tổng hợp",
  },
  {
    id: "activity-events",
    name: "Sự kiện",
    url: "/hoat-dong/su-kien",
    sort_order: 2,
    is_article: true,
    parent_id: "activity",
    level: 2,
    category_ids: ["cat-event"],
    tagsearch_values: ["Hội thảo", "Đăng ký", "Sự kiện nổi bật"],
    description: "Danh mục sự kiện",
  },
  {
    id: "library",
    name: "Thư viện ảnh",
    url: "/thu-vien-anh",
    sort_order: 4,
    is_article: false,
    parent_id: null,
    level: 1,
    category_ids: [],
    tagsearch_values: [],
    description: "Khu vực ảnh và album",
  },
  {
    id: "library-highlight",
    name: "Album nổi bật",
    url: "/thu-vien-anh/album-noi-bat",
    sort_order: 1,
    is_article: true,
    parent_id: "library",
    level: 2,
    category_ids: [],
    tagsearch_values: ["Album ảnh", "Thư viện số"],
    description: "Album ảnh nổi bật",
  },
];

export const headerArticleCategoryOptions: HeaderArticleCategoryOption[] = [
  { id: "cat-news", name: "Tin tổng hợp" },
  { id: "cat-activity", name: "Hoạt động VCCI" },
  { id: "cat-event", name: "Sự kiện" },
  { id: "cat-policy", name: "Chính sách" },
];



export function createHeaderConfigId() {
  return `menu-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getHeaderConfigSeed() {
  return headerConfigSeed;
}
