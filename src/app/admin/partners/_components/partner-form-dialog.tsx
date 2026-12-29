"use client";

import { useState } from "react";
import Image from "next/image";
import { ImagePlus, Save, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { AdminImagePicker } from "@/components/admin/image-picker";
import { CountryMultiSelect } from "@/components/admin/market-selects";
import { resolveCmsFileUrl } from "@/lib/utils/file";
import type { Partner as CmsPartnerItem } from "@/api/vcci-news/models/partner";
import {
  EMPTY_PARTNER_FORM,
  type PartnerFormDialogProps,
  type PartnerFormValues,
} from "./types";

type ImageFieldKind = "logo" | "banner";

const toFormValues = (initial: CmsPartnerItem | null): PartnerFormValues => {
  if (!initial) return EMPTY_PARTNER_FORM;

  return {
    id: initial.id,
    name: initial.name ?? "",
    slug: initial.slug ?? "",
    contact_name: initial.contact_name ?? "",
    contact_email: initial.contact_email ?? "",
    contact_phone: initial.contact_phone ?? "",
    website: initial.website ?? "",
    address: initial.address ?? "",
    description: initial.description ?? "",
    logo_id: initial.logo?.id ?? null,
    logo_url: initial.logo?.path ? resolveCmsFileUrl(initial.logo.path) : "",
    banner_id: initial.banner?.id ?? null,
    banner_url: initial.banner?.path ? resolveCmsFileUrl(initial.banner.path) : "",
    country_ids: (initial.countries ?? []).map((country) => country.id),
    is_featured: initial.is_featured,
    is_active: initial.is_active,
    sort_order: initial.sort_order ?? 0,
  };
};

export function PartnerFormDialog(props: PartnerFormDialogProps) {
  if (!props.open) return null;

  return <PartnerFormDialogContent key={props.initial?.id ?? "new-partner"} {...props} />;
}

function PartnerFormDialogContent({
  open,
  initial,
  saving,
  onOpenChange,
  onSave,
}: PartnerFormDialogProps) {
  const [form, setForm] = useState<PartnerFormValues>(() => toFormValues(initial));
  const [picker, setPicker] = useState<ImageFieldKind | null>(null);

  const handleField = <K extends keyof PartnerFormValues>(
    key: K,
    value: PartnerFormValues[K],
  ) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const clearImage = (kind: ImageFieldKind) => {
    if (kind === "logo") {
      handleField("logo_id", null);
      handleField("logo_url", "");
      return;
    }

    handleField("banner_id", null);
    handleField("banner_url", "");
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error("Vui lòng nhập tên đối tác");
      return;
    }

    const email = form.contact_email.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Email liên hệ không hợp lệ");
      return;
    }

    if (!Number.isFinite(form.sort_order) || form.sort_order < 0) {
      toast.error("Thứ tự hiển thị phải là số nguyên không âm");
      return;
    }

    await onSave({
      ...form,
      name: form.name.trim(),
      slug: form.slug.trim(),
      contact_name: form.contact_name.trim(),
      contact_email: email,
      contact_phone: form.contact_phone.trim(),
      website: form.website.trim(),
      address: form.address.trim(),
      description: form.description.trim(),
      sort_order: Math.floor(form.sort_order),
    });
  };

  const selectedId = picker === "logo" ? form.logo_id : form.banner_id;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {initial ? "Chỉnh sửa đối tác" : "Thêm đối tác mới"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-5 pt-2">
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
              <div className="space-y-1.5">
                <Label>
                  Tên đối tác <span
                  className="text-red-500">*</span>
                </Label>
                <Input
                  value={form.name}
                  onChange={(event) => handleField("name", event.target.value)}
                  placeholder="Nhập tên đối tác..."
                />
              </div>

              <div className="space-y-1.5">
                <Label>Thứ tự hiển thị</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.sort_order}
                  onChange={(event) => handleField("sort_order", Number(event.target.value))}
                  placeholder="0"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Slug</Label>
                <Input
                  value={form.slug}
                  onChange={(event) => handleField("slug", event.target.value)}
                  placeholder="Tự động tạo từ tên nếu để trống"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Website</Label>
                <Input
                  value={form.website}
                  onChange={(event) => handleField("website", event.target.value)}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-[#163b73]">Thông tin liên hệ</h3>
                <p className="mt-0.5 text-xs text-gray-500">Dùng để quản lý đầu mối làm việc với đối tác.</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label>Người liên hệ</Label>
                  <Input
                    value={form.contact_name}
                    onChange={(event) => handleField("contact_name", event.target.value)}
                    placeholder="Họ tên người liên hệ"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={form.contact_email}
                    onChange={(event) => handleField("contact_email", event.target.value)}
                    placeholder="contact@partner.vn"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Điện thoại</Label>
                  <Input
                    value={form.contact_phone}
                    onChange={(event) => handleField("contact_phone", event.target.value)}
                    placeholder="0901 234 567"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Địa chỉ</Label>
                <Input
                  value={form.address}
                  onChange={(event) => handleField("address", event.target.value)}
                  placeholder="Địa chỉ đối tác"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Mô tả</Label>
              <Textarea
                value={form.description}
                onChange={(event) => handleField("description", event.target.value)}
                placeholder="Giới thiệu ngắn về đối tác..."
                rows={3}
              />
            </div>

            <CountryMultiSelect
              values={form.country_ids}
              selected={initial?.countries}
              onChange={(values) => handleField("country_ids", values)}
              helpText="Đối tác sẽ hiện trong hồ sơ của các quốc gia được chọn."
            />

            <div className="space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-[#163b73]">Hình ảnh hiển thị</h3>
                <p className="mt-0.5 text-xs text-gray-500">
                  Banner dùng làm ảnh chính trên trang chủ; logo được hiển thị nổi bật trên banner hoặc dùng thay thế khi chưa có banner.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#063e8e]/10 bg-[#f8fbff] p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <Label>Logo</Label>
                    <span className="text-xs text-gray-500">Tỉ lệ 1:1</span>
                  </div>
                  <div className="mx-auto flex aspect-square w-full max-w-[200px] items-center justify-center overflow-hidden rounded-md border border-dashed border-[#063e8e]/15 bg-white">
                    {form.logo_url ? (
                      <Image
                        src={form.logo_url}
                        alt={form.name || "Logo đối tác"}
                        width={400}
                        height={400}
                        className="h-full w-full object-contain p-2"
                      />
                    ) : (
                      <ImagePlus className="h-7 w-7 text-[#063e8e]/40" />
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setPicker("logo")}
                    >
                      <ImagePlus className="mr-1.5 h-4 w-4" />
                      {form.logo_url ? "Đổi logo" : "Chọn logo"}
                    </Button>
                    {form.logo_url ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-gray-700"
                        onClick={() => clearImage("logo")}
                      >
                        <X className="mr-1.5 h-4 w-4" />
                        Bỏ chọn
                      </Button>
                    ) : null}
                  </div>
                </div>

                <div className="rounded-xl border border-[#063e8e]/10 bg-[#f8fbff] p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <Label>Banner</Label>
                    <span className="text-xs text-gray-500">Tỉ lệ 1:1</span>
                  </div>
                  <div className="mx-auto flex aspect-square w-full max-w-[200px] items-center justify-center overflow-hidden rounded-md border border-dashed border-[#063e8e]/15 bg-white">
                    {form.banner_url ? (
                      <Image
                        src={form.banner_url}
                        alt={form.name || "Banner đối tác"}
                        width={400}
                        height={400}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImagePlus className="h-7 w-7 text-[#063e8e]/40" />
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setPicker("banner")}
                    >
                      <ImagePlus className="mr-1.5 h-4 w-4" />
                      {form.banner_url ? "Đổi banner" : "Chọn banner"}
                    </Button>
                    {form.banner_url ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-gray-700"
                        onClick={() => clearImage("banner")}
                      >
                        <X className="mr-1.5 h-4 w-4" />
                        Bỏ chọn
                      </Button>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-3 rounded-xl border border-[#063e8e]/10 bg-[#f8fbff] p-4 sm:grid-cols-2">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <Label>Đối tác tiêu biểu</Label>
                  <p className="text-xs text-gray-500">Hiển thị trong khối đối tác trên trang chủ</p>
                </div>
                <Switch
                  checked={form.is_featured}
                  onCheckedChange={(checked) => handleField("is_featured", checked)}
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <Label>Đang hiển thị</Label>
                  <p className="text-xs text-gray-500">Tắt để ẩn đối tác khỏi trang chủ</p>
                </div>
                <Switch
                  checked={form.is_active}
                  onCheckedChange={(checked) => handleField("is_active", checked)}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#063e8e]/10 pt-4">
              <Button
                type="button"
                variant="outline"
                className="text-gray-700"
                onClick={() => onOpenChange(false)}
                disabled={saving}
              >
                <X className="mr-2 h-4 w-4" />
                Hủy
              </Button>
              <Button
                type="button"
                onClick={handleSave}
                disabled={saving}
              >
                <Save className="mr-2 h-4 w-4" />
                Lưu
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AdminImagePicker
        open={picker !== null}
        selectedId={selectedId}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setPicker(null);
        }}
        onSelect={(item) => {
          if (picker === "logo") {
            handleField("logo_id", item.id);
            handleField("logo_url", item.url);
            return;
          }

          handleField("banner_id", item.id);
          handleField("banner_url", item.url);
        }}
      />
    </>
  );
}
