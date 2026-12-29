"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { toCmsSlug } from "@/lib/utils/cms-slug";
import type { TagFormValues } from "./types";

interface TagFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formValues: TagFormValues;
  onFormValuesChange: React.Dispatch<React.SetStateAction<TagFormValues>>;
  isSubmitting: boolean;
  onSubmit: () => void;
}

export function TagFormDialog({
  open,
  onOpenChange,
  formValues,
  onFormValuesChange,
  isSubmitting,
  onSubmit,
}: TagFormDialogProps) {
  const handleNameChange = (value: string) => {
    onFormValuesChange((previous) => ({
      ...previous,
      name: value,
      slug: toCmsSlug(value),
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {formValues.id ? "Chỉnh sửa tag" : "Tạo tag"}
          </DialogTitle>
          <DialogDescription className="text-gray-700">
            Tag ở đây dùng cho phần tag tìm kiếm của bài viết.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div>
            <Label className="mb-1.5 block">
              Tên tag <span
              className="text-red-600">*</span>
            </Label>
            <Input
              value={formValues.name}
              onChange={(event) => handleNameChange(event.target.value)}
              placeholder="Nhập tên tag"
            />
          </div>

          <div>
            <Label className="mb-1.5 block">Slug</Label>
            <Input
              value={formValues.slug}
              onChange={(event) =>
                onFormValuesChange((previous) => ({
                  ...previous,
                  slug: toCmsSlug(event.target.value),
                }))
              }
              placeholder="slug-tag"
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className="text-gray-700"
            onClick={() => onOpenChange(false)}
          >
            Hủy
          </Button>
          <Button
            type="button"
            disabled={isSubmitting}
            onClick={() => void onSubmit()}
          >
            {isSubmitting ? "Đang lưu..." : formValues.id ? "Cập nhật tag" : "Lưu tag"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
