import type { Member as CmsMemberItem } from "@/api/vcci-news/models/member";

export const PAGE_SIZE = 10;

export interface MemberFormValues {
  id?: string;
  name: string;
  slug: string;
  logo_id: string | null;
  logo_url: string;
  website: string;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
}

export const EMPTY_MEMBER_FORM: MemberFormValues = {
  name: "",
  slug: "",
  logo_id: null,
  logo_url: "",
  website: "",
  is_featured: true,
  is_active: true,
  sort_order: 0,
};

export interface MemberFormDialogProps {
  open: boolean;
  initial: CmsMemberItem | null;
  saving: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: MemberFormValues) => Promise<void>;
}
