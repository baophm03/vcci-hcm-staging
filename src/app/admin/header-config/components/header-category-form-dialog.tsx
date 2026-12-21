"use client";

import * as React from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toSlug } from "@/lib/utils/header-category";
import type { HeaderCategoryTreeItem } from "@/api/vcci-news/types/header-config";

export type HeaderCategoryFormMode = "create" | "edit";

export interface HeaderCategoryFormValues {
  id?: string;
  name: string;
  name_en: string;
  slug: string;
  url: string;
  sort_order: string;
  parent_id: string;
  description: string;
}

interface HeaderCategoryFormDialogProps {
  mode: HeaderCategoryFormMode;
  open: boolean;
  values: HeaderCategoryFormValues;
  parentOptions: HeaderCategoryTreeItem[];
  canChangeParent: boolean;
  onOpenChange: (open: boolean) => void;
  onValuesChange: React.Dispatch<React.SetStateAction<HeaderCategoryFormValues>>;
  onSubmit: () => void;
}

/** "gioi-thieu" -> "/gioi-thieu"; slug đã bắt đầu bằng "/" (VD: "/" trang chủ) thì giữ nguyên */
const slugToUrl = (slug: string) => {
  const value = slug.trim();
  return value.startsWith("/") ? value : `/${value}`;
};

const fieldClassName =
  "rounded-xl border-[#063e8e]/15 bg-white text-gray-700 placeholder:text-gray-700 focus-visible:ring-[#063e8e]/30";

const selectTriggerClassName =
  "rounded-xl border-[#063e8e]/15 bg-white text-gray-700 data-[placeholder]:text-gray-700 focus:ring-[#063e8e]/30";

const selectContentClassName = "border-[#063e8e]/15 bg-white text-gray-700";

const selectItemClassName =
  "text-gray-700 focus:bg-[#063e8e]/10 focus:text-[#063e8e]";

export function HeaderCategoryFormDialog({
  mode,
  open,
  values,
  parentOptions,
  canChangeParent,
  onOpenChange,
  onValuesChange,
  onSubmit,
}: HeaderCategoryFormDialogProps) {
  const title = mode === "create" ? "Tạo danh mục" : "Chỉnh sửa danh mục";

  const setField = <K extends keyof HeaderCategoryFormValues>(
    key: K,
    value: HeaderCategoryFormValues[K],
  ) => {
    onValuesChange((previous) => ({ ...previous, [key]: value }));
  };

  // Đường dẫn tự điền theo slug cho tới khi người dùng tự sửa đường dẫn
  const withSlug = (previous: HeaderCategoryFormValues, slug: string): HeaderCategoryFormValues => ({
    ...previous,
    slug,
    url: !previous.url || previous.url === slugToUrl(previous.slug) ? slugToUrl(slug) : previous.url,
  });

  const handleNameChange = (value: string) => {
    onValuesChange((previous) => ({ ...withSlug(previous, toSlug(value)), name: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto rounded-3xl border-[#063e8e]/15 bg-white text-gray-700 shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-[#063e8e]">{title}</DialogTitle>
          <DialogDescription className="text-gray-700">
            Thiết lập cấu trúc danh mục hiển thị trên header của website.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-4 py-2 md:grid-cols-2">
          <div>
            <Label className="mb-1.5 block text-gray-700">
              Tên danh mục <span className="text-red-600">*</span>
            </Label>
            <Input
              value={values.name}
              onChange={(event) => handleNameChange(event.target.value)}
              placeholder="Nhập tên danh mục"
              className={fieldClassName}
            />
          </div>

          <div>
            <Label className="mb-1.5 block text-gray-700">Tên danh mục (English)</Label>
            <Input
              value={values.name_en}
              onChange={(event) => setField("name_en", event.target.value)}
              placeholder="VD: News"
              className={fieldClassName}
            />
            <p className="mt-1 text-xs text-gray-500">Để trống sẽ hiển thị tên tiếng Việt ở bản tiếng Anh.</p>
          </div>

          <div>
            <Label className="mb-1.5 block text-gray-700">Danh mục cha</Label>
            <Select
              disabled={!canChangeParent}
              value={values.parent_id || "__root__"}
              onValueChange={(value) =>
                setField("parent_id", value === "__root__" ? "" : value)
              }
            >
              <SelectTrigger className={selectTriggerClassName}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className={selectContentClassName}>
                <SelectItem value="__root__" className={selectItemClassName}>
                  Không có danh mục cha
                </SelectItem>
                {parentOptions
                  .filter((item) => item.id !== values.id)
                  .map((item) => (
                    <SelectItem
                      key={item.id}
                      value={item.id}
                      className={selectItemClassName}
                    >
                      {item.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            {!canChangeParent ? (
              <p className="mt-1 text-xs text-gray-700">
                Danh mục đang có danh mục con nên không thể chuyển thành danh mục con.
              </p>
            ) : null}
          </div>

          <div>
            <Label className="mb-1.5 block text-gray-700">
              Thứ tự <span className="text-red-600">*</span>
            </Label>
            <Input
              type="number"
              min="0"
              value={values.sort_order}
              onChange={(event) => setField("sort_order", event.target.value)}
              placeholder="1"
              className={fieldClassName}
            />
          </div>

          <div>
            <Label className="mb-1.5 block text-gray-700">
              Slug <span className="text-red-600">*</span>
            </Label>
            <Input
              value={values.slug}
              onChange={(event) => onValuesChange((previous) => withSlug(previous, event.target.value))}
              placeholder="gioi-thieu"
              className={fieldClassName}
            />
            <p className="mt-1 text-xs text-gray-700">Nhập &quot;/&quot; để trỏ về trang chủ.</p>
          </div>

          <div className="md:col-span-2">
            <Label className="mb-1.5 block text-gray-700">
              Đường dẫn <span className="text-red-600">*</span>
            </Label>
            <Input
              value={values.url}
              onChange={(event) => setField("url", event.target.value)}
              placeholder="/gioi-thieu"
              className={`${fieldClassName} font-mono`}
            />
            <p className="mt-1 text-xs text-gray-700">
              Link người dùng truy cập khi bấm vào menu, VD: &quot;/&quot; (trang chủ), &quot;/tin-vcci&quot; hoặc link
              ngoài &quot;https://...&quot;.
            </p>
          </div>

          <div className="md:col-span-2">
            <Label className="mb-1.5 block text-gray-700">Mô tả</Label>
            <Textarea
              rows={3}
              value={values.description}
              onChange={(event) => setField("description", event.target.value)}
              placeholder="Ghi mô tả về danh mục"
              className={fieldClassName}
            />
          </div>

        </div>

        <DialogFooter>
          <Button
            variant="outline"
            className="border-[#063e8e]/15 bg-white text-gray-700 hover:bg-[#063e8e]/10 hover:text-[#063e8e]"
            onClick={() => onOpenChange(false)}
          >
            Hủy
          </Button>
          <Button
            className="bg-[#063e8e] text-white hover:bg-[#063e8e]/90"
            onClick={onSubmit}
          >
            {mode === "create" ? "Lưu danh mục" : "Cập nhật danh mục"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
