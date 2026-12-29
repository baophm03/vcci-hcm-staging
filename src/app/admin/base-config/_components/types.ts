import type { Logo } from "@/api/vcci-news/models";
import type { AdminMediaItem } from "@/mockdata/admin-news";

export type ConfigItemMode = "logo" | "banner";
export type LogoMediaItem = AdminMediaItem & {
  logoId?: string;
};

export type LogoListResponse = {
  rows?: Logo[];
};

export type PageEnvelope<T> = {
  rows?: T[];
  count?: number;
  page?: number;
  pageSize?: number;
};

export type ConfigItemForm = {
  name: string;
  imageId: string;
  isActive: boolean;
  displayTimeSeconds: number;
  sortOrder: number;
};
