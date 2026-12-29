"use client";

import { type ChangeEvent, useRef } from "react";
import { ExternalLink, Link2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { usePostApiV10FileUpload } from "@/api/vcci-news/endpoints/file";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { resolveCmsFileUrl } from "@/lib/utils/file";

export interface DocumentDraft {
  key: string;
  title: string;
  title_en: string;
  /** Có giá trị: file đã tải lên. null: dùng liên kết nhập tay trong `url` */
  file_id: string | null;
  url: string;
}

export function DocumentsField({
  values,
  onChange,
}: {
  values: DocumentDraft[];
  /** Nhận hàm cập nhật vì tải file mất thời gian, danh sách có thể đã đổi trong lúc chờ */
  onChange: (update: (current: DocumentDraft[]) => DocumentDraft[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadMutation = usePostApiV10FileUpload();

  const add = (item: Omit<DocumentDraft, "key" | "title_en">) =>
    onChange((current) => [...current, { key: crypto.randomUUID(), title_en: "", ...item }]);

  const update = (key: string, changes: Partial<DocumentDraft>) =>
    onChange((current) => current.map((item) => (item.key === key ? { ...item, ...changes } : item)));

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    try {
      const { responseData } = await uploadMutation.mutateAsync({ data: { file, original: file.name } });
      if (!responseData?.id) throw new Error("Không thể tải tài liệu lên");
      add({ title: file.name.replace(/\.[^.]+$/, ""), file_id: responseData.id, url: responseData.path ?? "" });
      toast.success("Đã tải tài liệu lên. Bấm Lưu hồ sơ để áp dụng.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể tải tài liệu lên");
    } finally {
      input.value = "";
    }
  };

  return (
    <div className="space-y-3">
      {values.map((item, index) => (
        <div key={item.key} className="flex items-start gap-3 rounded-xl border border-[#063e8e]/10 bg-[#f8fbff] p-3">
          <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
            <Input
              value={item.title}
              placeholder="Tên tài liệu"
              aria-label={`Tên tài liệu ${index + 1}`}
              onChange={(event) => update(item.key, { title: event.target.value })}
            />
            <Input
              value={item.title_en}
              placeholder="Tên tiếng Anh"
              aria-label={`Tên tiếng Anh của tài liệu ${index + 1}`}
              onChange={(event) => update(item.key, { title_en: event.target.value })}
            />
            <div className="min-w-0 sm:col-span-2">
              {item.file_id ? (
                <a
                  href={resolveCmsFileUrl(item.url)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex max-w-full items-center gap-1.5 text-sm text-[#063e8e] hover:underline"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" />
                  <span className="truncate">Mở file đã tải lên</span>
                </a>
              ) : (
                <Input
                  value={item.url}
                  placeholder="https://..."
                  aria-label={`Liên kết của tài liệu ${index + 1}`}
                  onChange={(event) => update(item.key, { url: event.target.value })}
                />
              )}
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="shrink-0 border-red-200 text-red-700 hover:bg-red-50"
            aria-label={`Bỏ tài liệu ${index + 1}`}
            onClick={() => onChange((current) => current.filter((other) => other.key !== item.key))}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
        className="hidden"
        onChange={handleUpload}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={uploadMutation.isPending}
          onClick={() => inputRef.current?.click()}
        >
          <Upload className="mr-2 h-4 w-4" />
          {uploadMutation.isPending ? "Đang tải..." : "Tải file lên"}
        </Button>
        <Button type="button" variant="outline" onClick={() => add({ title: "", file_id: null, url: "" })}>
          <Link2 className="mr-2 h-4 w-4" />
          Thêm liên kết
        </Button>
      </div>
    </div>
  );
}
