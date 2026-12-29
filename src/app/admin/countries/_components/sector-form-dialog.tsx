"use client";

import { useState } from "react";
import { Save, X } from "lucide-react";
import { toast } from "sonner";
import type { Sector } from "@/api/vcci-news/models/sector";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export interface SectorFormValues {
  name: string;
  name_en: string | null;
  slug?: string;
  sort_order: number;
  is_active: boolean;
}

export function SectorFormDialog({
  initial,
  saving,
  onClose,
  onSave,
}: {
  initial: Sector | null;
  saving: boolean;
  onClose: () => void;
  onSave: (values: SectorFormValues) => Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [nameEn, setNameEn] = useState(initial?.name_en ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [sortOrder, setSortOrder] = useState(initial?.sort_order ?? 0);
  const [isActive, setIsActive] = useState(initial?.is_active ?? true);

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Vui lòng nhập tên lĩnh vực");
      return;
    }

    await onSave({
      name: name.trim(),
      name_en: nameEn.trim() || null,
      slug: slug.trim() || undefined,
      sort_order: Math.max(0, Math.floor(sortOrder) || 0),
      is_active: isActive,
    });
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{initial ? "Chỉnh sửa lĩnh vực" : "Thêm lĩnh vực"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label htmlFor="sector-name">
              Tên lĩnh vực <span className="text-red-600">*</span>
            </Label>
            <Input id="sector-name" value={name} onChange={(event) => setName(event.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sector-name-en">Tên tiếng Anh</Label>
            <Input id="sector-name-en" value={nameEn} onChange={(event) => setNameEn(event.target.value)} />
          </div>
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_140px]">
            <div className="space-y-1.5">
              <Label htmlFor="sector-slug">Slug</Label>
              <Input
                id="sector-slug"
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                placeholder="Tự động tạo từ tên nếu để trống"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sector-order">Thứ tự hiển thị</Label>
              <Input
                id="sector-order"
                type="number"
                min={0}
                value={sortOrder}
                onChange={(event) => setSortOrder(Number(event.target.value))}
              />
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#063e8e]/10 bg-[#f8fbff] p-4">
            <div>
              <Label>Đang dùng</Label>
              <p className="text-xs text-gray-500">Tắt để không cho chọn thêm; bài đã gắn vẫn giữ nguyên.</p>
            </div>
            <Switch checked={isActive} onCheckedChange={setIsActive} aria-label="Đang dùng" />
          </div>

          <div className="flex justify-end gap-2 border-t border-[#063e8e]/10 pt-4">
            <Button type="button" variant="outline" className="text-gray-700" onClick={onClose} disabled={saving}>
              <X className="mr-2 h-4 w-4" />
              Hủy
            </Button>
            <Button type="button" onClick={handleSave} disabled={saving}>
              <Save className="mr-2 h-4 w-4" />
              Lưu
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
