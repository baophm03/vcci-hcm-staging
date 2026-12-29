"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";
import {
  getGetApiV10CountryIdQueryKey,
  getGetApiV10CountryManageQueryKey,
  getGetApiV10MarketRegionQueryKey,
  useGetApiV10MarketRegion,
  usePatchApiV10CountryId,
  usePostApiV10Country,
} from "@/api/vcci-news/endpoints/country";
import type { Country } from "@/api/vcci-news/models/country";
import type { CountryCreate } from "@/api/vcci-news/models/countryCreate";
import { FormSection } from "@/components/admin/form-section";
import { AdminRichTextEditor } from "@/components/shared/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { usePermission } from "@/hooks/usePermission";
import { DocumentsField, type DocumentDraft } from "./documents-field";
import { FactsField, type FactDraft } from "./facts-field";

const newKey = () => crypto.randomUUID();

const toForm = (country: Country | null) => ({
  region_id: country?.region_id ?? "",
  name: country?.name ?? "",
  name_en: country?.name_en ?? "",
  slug: country?.slug ?? "",
  iso_code: country?.iso_code ?? "",
  sort_order: country?.sort_order ?? 0,
  is_active: country?.is_active ?? true,
  summary: country?.summary ?? "",
  summary_en: country?.summary_en ?? "",
  content: country?.content ?? "",
  content_en: country?.content_en ?? "",
  facts: (country?.facts ?? []).map(
    (fact): FactDraft => ({
      key: newKey(),
      label: fact.label,
      label_en: fact.label_en ?? "",
      value: fact.value,
      value_en: fact.value_en ?? "",
    }),
  ),
  documents: (country?.documents ?? []).map(
    (item): DocumentDraft => ({
      key: newKey(),
      title: item.title,
      title_en: item.title_en ?? "",
      file_id: item.file_id ?? null,
      url: item.url,
    }),
  ),
});

type CountryFormState = ReturnType<typeof toForm>;

const validate = (form: CountryFormState): string | null => {
  if (!form.name.trim()) return "Vui lòng nhập tên quốc gia";
  if (!form.region_id) return "Vui lòng chọn khu vực";
  if (form.iso_code.trim() && !/^[a-z]{2}$/i.test(form.iso_code.trim())) return "Mã quốc gia phải gồm 2 chữ cái";
  if (form.facts.some((fact) => !fact.label.trim() || !fact.value.trim())) {
    return "Mỗi chỉ tiêu cần có tên và giá trị";
  }
  if (form.documents.some((item) => !item.title.trim())) return "Mỗi tài liệu cần có tên";
  if (form.documents.some((item) => !item.file_id && !/^(https?:\/\/|\/(?!\/))/i.test(item.url.trim()))) {
    return "Mỗi tài liệu cần có file tải lên hoặc liên kết bắt đầu bằng https://";
  }
  return null;
};

const toPayload = (form: CountryFormState): CountryCreate => ({
  region_id: form.region_id,
  name: form.name.trim(),
  name_en: form.name_en.trim() || null,
  slug: form.slug.trim() || undefined,
  iso_code: form.iso_code.trim().toUpperCase() || null,
  sort_order: Math.max(0, Math.floor(form.sort_order) || 0),
  is_active: form.is_active,
  summary: form.summary.trim() || null,
  summary_en: form.summary_en.trim() || null,
  content: form.content.trim() || null,
  content_en: form.content_en.trim() || null,
  facts: form.facts.map((fact) => ({
    label: fact.label.trim(),
    label_en: fact.label_en.trim() || null,
    value: fact.value.trim(),
    value_en: fact.value_en.trim() || null,
  })),
  documents: form.documents.map((item) => ({
    title: item.title.trim(),
    title_en: item.title_en.trim() || null,
    ...(item.file_id ? { file_id: item.file_id } : { file_url: item.url.trim() }),
  })),
});

export function CountryForm({ country }: { country: Country | null }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const canSave = usePermission("COUNTRIES", country ? "UPDATE" : "CREATE");
  const [form, setForm] = useState(() => toForm(country));

  const { data: regionsData } = useGetApiV10MarketRegion();
  const createMutation = usePostApiV10Country();
  const updateMutation = usePatchApiV10CountryId();
  const saving = createMutation.isPending || updateMutation.isPending;

  const handleField = <K extends keyof CountryFormState>(key: K, value: CountryFormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving || !canSave) return;

    const problem = validate(form);
    if (problem) {
      toast.error(problem);
      return;
    }

    try {
      const { responseData: saved } = country
        ? await updateMutation.mutateAsync({ id: country.id, data: toPayload(form) })
        : await createMutation.mutateAsync({ data: toPayload(form) });

      toast.success(country ? "Đã cập nhật hồ sơ" : "Đã thêm quốc gia");
      setForm(toForm(saved));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getGetApiV10CountryManageQueryKey(), exact: false }),
        queryClient.invalidateQueries({ queryKey: getGetApiV10CountryIdQueryKey(saved.id) }),
        queryClient.invalidateQueries({ queryKey: getGetApiV10MarketRegionQueryKey() }),
      ]);
      if (!country) router.replace(`/admin/countries/${saved.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể lưu hồ sơ");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" size="icon" asChild className="text-gray-700">
          <Link href="/admin/countries" aria-label="Quay lại danh sách">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-lg font-semibold text-[#163b73]">
          {country ? `Hồ sơ ${country.name}` : "Thêm quốc gia"}
        </h1>
        {canSave ? (
          <Button type="submit" disabled={saving} className="ml-auto">
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Đang lưu..." : "Lưu hồ sơ"}
          </Button>
        ) : null}
      </div>

      <FormSection title="Thông tin chung">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="country-name">
              Tên quốc gia <span className="text-red-600">*</span>
            </Label>
            <Input
              id="country-name"
              value={form.name}
              onChange={(event) => handleField("name", event.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="country-name-en">Tên tiếng Anh</Label>
            <Input
              id="country-name-en"
              value={form.name_en}
              onChange={(event) => handleField("name_en", event.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="country-region">
              Khu vực <span className="text-red-600">*</span>
            </Label>
            <Select value={form.region_id} onValueChange={(value) => value && handleField("region_id", value)}>
              <SelectTrigger id="country-region">
                <SelectValue placeholder="Chọn khu vực" />
              </SelectTrigger>
              <SelectContent>
                {(regionsData?.responseData ?? []).map((region) => (
                  <SelectItem key={region.id} value={region.id}>
                    {region.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="country-slug">Slug</Label>
            <Input
              id="country-slug"
              value={form.slug}
              onChange={(event) => handleField("slug", event.target.value)}
              placeholder="Tự động tạo từ tên nếu để trống"
            />
            {form.slug ? (
              <p className="text-xs text-gray-500">Đường dẫn hồ sơ: /ho-so-thi-truong/{form.slug}</p>
            ) : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="country-iso">Mã quốc gia (2 chữ cái)</Label>
            <Input
              id="country-iso"
              value={form.iso_code}
              maxLength={2}
              onChange={(event) => handleField("iso_code", event.target.value)}
              placeholder="PL"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="country-order">Thứ tự hiển thị</Label>
            <Input
              id="country-order"
              type="number"
              min={0}
              value={form.sort_order}
              onChange={(event) => handleField("sort_order", Number(event.target.value))}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="country-summary">Tóm tắt</Label>
            <Textarea
              id="country-summary"
              rows={4}
              maxLength={2000}
              value={form.summary}
              onChange={(event) => handleField("summary", event.target.value)}
              placeholder="Hiện ở khung bên phải khi bấm vào quốc gia trên bản đồ"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="country-summary-en">Tóm tắt tiếng Anh</Label>
            <Textarea
              id="country-summary-en"
              rows={4}
              maxLength={2000}
              value={form.summary_en}
              onChange={(event) => handleField("summary_en", event.target.value)}
            />
          </div>
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#063e8e]/10 bg-[#f8fbff] p-4 md:col-span-2">
            <div>
              <Label>Đang hiển thị</Label>
              <p className="text-xs text-gray-500">Tắt để ẩn quốc gia khỏi bản đồ và đóng trang hồ sơ.</p>
            </div>
            <Switch
              checked={form.is_active}
              onCheckedChange={(checked) => handleField("is_active", checked)}
              aria-label="Đang hiển thị"
            />
          </div>
        </div>
      </FormSection>

      <FormSection
        title="Chỉ tiêu"
        description="Các số liệu ngắn như dân số, GDP, kim ngạch thương mại với Việt Nam. Nên ghi kèm năm."
      >
        <FactsField
          values={form.facts}
          onChange={(facts) => handleField("facts", facts)}
          onAdd={() =>
            handleField("facts", [...form.facts, { key: newKey(), label: "", label_en: "", value: "", value_en: "" }])
          }
        />
      </FormSection>

      <FormSection title="Nội dung hồ sơ">
        <div className="space-y-5">
          <div>
            <Label className="mb-1.5 block">Tiếng Việt</Label>
            <AdminRichTextEditor
              value={form.content}
              onChange={(value) => handleField("content", value)}
              placeholder="Thông tin thị trường, quy định xuất nhập khẩu, lưu ý khi làm việc..."
            />
          </div>
          <div>
            <Label className="mb-1.5 block">Tiếng Anh</Label>
            <AdminRichTextEditor
              value={form.content_en}
              onChange={(value) => handleField("content_en", value)}
              placeholder="Để trống thì bản tiếng Anh không hiện phần nội dung"
            />
          </div>
        </div>
      </FormSection>

      <FormSection title="Tài liệu" description="Tải file lên hoặc dán liên kết. Hiện ở cuối trang hồ sơ.">
        <DocumentsField
          values={form.documents}
          onChange={(update) => setForm((current) => ({ ...current, documents: update(current.documents) }))}
        />
      </FormSection>
    </form>
  );
}
