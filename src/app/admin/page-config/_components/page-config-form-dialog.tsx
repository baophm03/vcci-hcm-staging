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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

import {
  PAGE_CONFIG_CONTENT_TYPES,
  PAGE_CONFIG_CONTENT_TYPE_LABELS,
  PAGE_CONFIG_TYPES,
  PAGE_CONFIG_TYPE_DESCRIPTIONS,
  PAGE_CONFIG_TYPE_LABELS,
  toPathSegment,
  type PageConfigFormValues,
} from "./types";

interface PageConfigFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formValues: PageConfigFormValues;
  onFormValuesChange: React.Dispatch<React.SetStateAction<PageConfigFormValues>>;
  isSubmitting: boolean;
  onSubmit: () => void;
}

export function PageConfigFormDialog({
  open,
  onOpenChange,
  formValues,
  onFormValuesChange,
  isSubmitting,
  onSubmit,
}: PageConfigFormDialogProps) {
  const setField = <K extends keyof PageConfigFormValues>(key: K, value: PageConfigFormValues[K]) =>
    onFormValuesChange((previous) => ({ ...previous, [key]: value }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            {formValues.id ? "Chỉnh sửa trang" : "Thêm trang"}
          </DialogTitle>
          <DialogDescription className="text-gray-700">
            Khai báo trang của website. Bài viết được gắn vào trang, header chỉ cần trỏ liên kết tới đường dẫn trang.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-2 md:grid-cols-2">
          <div className="space-y-4">
            <div>
              <Label className="mb-1.5 block">
                Tên trang <span
                className="text-red-600">*</span>
              </Label>
              <Input
                value={formValues.name}
                onChange={(event) => setField("name", event.target.value)}
                placeholder="VD: Tin VCCI"
              />
            </div>

            <div>
              <Label className="mb-1.5 block">Tên trang (English)</Label>
              <Input
                value={formValues.name_en}
                onChange={(event) => setField("name_en", event.target.value)}
                placeholder="VD: VCCI News"
              />
              <p className="mt-1 text-xs text-gray-500">Để trống sẽ hiển thị tên tiếng Việt ở bản tiếng Anh.</p>
            </div>

            <div>
              <Label className="mb-1.5 block">
                Đường dẫn trang <span
                className="text-red-600">*</span>
              </Label>
              <div className="flex items-center">
                <span className="flex h-10 shrink-0 items-center rounded-l-lg border border-r-0 border-[#063e8e]/15 bg-[#f8fbff] px-3 font-mono text-sm text-gray-500 shadow-sm">
                  /
                </span>
                <Input
                  value={toPathSegment(formValues.path)}
                  onChange={(event) => setField("path", `/${toPathSegment(event.target.value)}`)}
                  placeholder="tin-vcci"
                  className="rounded-l-none font-mono"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Đường dẫn trang chỉ có 1 cấp, dạng /abc (không hỗ trợ /abc/xyz), gồm chữ không dấu, số và - _ . ~; không trùng slug bài tin tức.
                Đổi đường dẫn trang cần cập nhật lại liên kết ở header.
              </p>
            </div>

            <div>
              <Label className="mb-1.5 block">Loại thiết kế</Label>
              <Select
                value={formValues.type}
                onValueChange={(value) => setField("type", value as PageConfigFormValues["type"])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAGE_CONFIG_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {PAGE_CONFIG_TYPE_LABELS[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="mt-1 text-xs text-gray-500">{PAGE_CONFIG_TYPE_DESCRIPTIONS[formValues.type]}</p>
            </div>

            <div>
              <Label className="mb-1.5 block">Thể loại nội dung</Label>
              <Select
                value={formValues.content_type}
                onValueChange={(value) =>
                  setField("content_type", value as PageConfigFormValues["content_type"])
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAGE_CONFIG_CONTENT_TYPES.map((contentType) => (
                    <SelectItem key={contentType} value={contentType}>
                      {PAGE_CONFIG_CONTENT_TYPE_LABELS[contentType]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="mt-1 text-xs text-gray-500">
                Dùng để lọc trang khi đăng bài viết: bài tin tức chỉ chọn được trang Tin tức, tick
                &quot;Sự kiện&quot; thì chọn được trang Sự kiện.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label className="mb-1.5 block">Mô tả</Label>
              <Textarea
                value={formValues.description}
                onChange={(event) => setField("description", event.target.value)}
                placeholder="Mô tả ngắn (dùng cho SEO)"
                rows={6}
              />
            </div>

            <div>
              <Label className="mb-1.5 block">Mô tả (English)</Label>
              <Textarea
                value={formValues.description_en}
                onChange={(event) => setField("description_en", event.target.value)}
                placeholder="Short description (SEO)"
                rows={4}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[#063e8e]/10 bg-[#f8fbff] px-4 py-3">
          <div>
            <Label className="block">Kích hoạt</Label>
            <p className="text-xs text-gray-500">Tắt để ẩn trang khỏi website.</p>
          </div>
          <Switch
            checked={formValues.is_active}
            onCheckedChange={(checked) => setField("is_active", checked)}
          />
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Hủy
          </Button>
          <Button
            type="button"
            onClick={onSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Đang lưu..." : "Lưu trang"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
