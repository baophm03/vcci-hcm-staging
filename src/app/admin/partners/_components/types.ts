import type { Partner as CmsPartnerItem } from "@/api/vcci-news/models/partner";

export const PAGE_SIZE = 10;

export interface PartnerFormValues {
  id?: string;
  name: string;
  slug: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  website: string;
  address: string;
  description: string;
  logo_id: string | null;
  logo_url: string;
  banner_id: string | null;
  banner_url: string;
  country_ids: string[];
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
}

export const EMPTY_PARTNER_FORM: PartnerFormValues = {
  name: "",
  slug: "",
  contact_name: "",
  contact_email: "",
  contact_phone: "",
  website: "",
  address: "",
  description: "",
  logo_id: null,
  logo_url: "",
  banner_id: null,
  banner_url: "",
  country_ids: [],
  is_featured: true,
  is_active: true,
  sort_order: 0,
};

export interface PartnerFormDialogProps {
  open: boolean;
  initial: CmsPartnerItem | null;
  saving: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: PartnerFormValues) => Promise<void>;
}
