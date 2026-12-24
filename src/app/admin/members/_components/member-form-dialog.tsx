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
import { AdminImagePicker } from "@/components/admin/image-picker";
import { resolveCmsFileUrl } from "@/lib/utils/file";
import type { Member as CmsMemberItem } from "@/api/vcci-news/models/member";
import {
  EMPTY_MEMBER_FORM,
  type MemberFormDialogProps,
  type MemberFormValues,
} from "./types";

const toFormValues = (initial: CmsMemberItem | null): MemberFormValues => {
  if (!initial) return EMPTY_MEMBER_FORM;

  return {
    id: initial.id,
    name: initial.name ?? "",
    slug: initial.slug ?? "",
    logo_id: initial.logo?.id ?? null,
    logo_url: initial.logo?.path ? resolveCmsFileUrl(initial.logo.path) : "",
    website: initial.website ?? "",
    is_featured: initial.is_featured,
    is_active: initial.is_active,
    sort_order: initial.sort_order ?? 0,
  };
};

export function MemberFormDialog(props: MemberFormDialogProps) {
  if (!props.open) return null;

  return <MemberFormDialogContent key={props.initial?.id ?? "new-member"} {...props} />;
}

function MemberFormDialogContent({
  open,
  initial,
  saving,
  onOpenChange,
  onSave,
}: MemberFormDialogProps) {
  const [form, setForm] = useState<MemberFormValues>(() => toFormValues(initial));
  const [pickerOpen, setPickerOpen] = useState(false);

  const handleField = <K extends keyof MemberFormValues>(
    key: K,
    value: MemberFormValues[K],
  ) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error("Vui lòng nhập tên hội viên");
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
      website: form.website.trim(),
      sort_order: Math.floor(form.sort_order),
    });
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {initial ? "Chỉnh sửa hội viên" : "Thêm hội viên mới"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label>
                Tên hội viên <span
                className="text-red-500">*</span>
              </Label>
              <Input
                value={form.name}
                onChange={(event) => handleField("name", event.target.value)}
                placeholder="Nhập tên hội viên..."
              />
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

            <div className="space-y-1.5">
              <Label>Liên kết</Label>
              <Input
                value={form.website}
                onChange={(event) => handleField("website", event.target.value)}
                placeholder="https://..."
              />
              <p className="text-xs text-gray-500">
                Khi khách bấm vào hội viên trên trang chủ sẽ mở liên kết này. Để trống nếu không cần liên kết.
              </p>
            </div>

            <div className="space-y-2">
              <Label>Logo hội viên</Label>
              <div className="flex items-start gap-4">
                <div className="flex aspect-square w-36 shrink-0 items-center justify-center overflow-hidden rounded-md border border-dashed border-[#063e8e]/15 bg-[#f8fbff]">
                  {form.logo_url ? (
                    <Image
                      src={form.logo_url}
                      alt={form.name || "Logo hội viên"}
                      width={288}
                      height={288}
                      className="h-full w-full object-contain p-2"
                    />
                  ) : (
                    <ImagePlus className="h-7 w-7 text-[#063e8e]/40" />
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setPickerOpen(true)}
                  >
                    <ImagePlus className="mr-2 h-4 w-4" />
                    {form.logo_url ? "Đổi logo" : "Chọn logo"}
                  </Button>

                  {form.logo_url ? (
                    <Button
                      type="button"
                      variant="outline"
                      className="text-gray-700"
                      onClick={() => {
                        handleField("logo_id", null);
                        handleField("logo_url", "");
                      }}
                    >
                      <X className="mr-2 h-4 w-4" />
                      Bỏ chọn
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="grid gap-3 rounded-xl border border-[#063e8e]/10 bg-[#f8fbff] p-4 sm:grid-cols-2">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <Label>Hội viên tiêu biểu</Label>
                  <p className="text-xs text-gray-500">Hiển thị trong khối hội viên tiêu biểu</p>
                </div>
                <Switch
                  checked={form.is_featured}
                  onCheckedChange={(checked) => handleField("is_featured", checked)}
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <Label>Đang hiển thị</Label>
                  <p className="text-xs text-gray-500">Tắt để ẩn hội viên khỏi trang chủ</p>
                </div>
                <Switch
                  checked={form.is_active}
                  onCheckedChange={(checked) => handleField("is_active", checked)}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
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
        open={pickerOpen}
        selectedId={form.logo_id}
        onOpenChange={setPickerOpen}
        onSelect={(item) => {
          handleField("logo_id", item.id);
          handleField("logo_url", item.url);
        }}
      />
    </>
  );
}
