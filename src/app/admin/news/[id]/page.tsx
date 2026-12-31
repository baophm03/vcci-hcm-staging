"use client";

import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import dayjs from "dayjs";
import { ArrowLeft, Eye, Save, Send, Upload, X, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { AdminImagePicker } from "@/components/admin/image-picker";
import { FormSection } from "@/components/admin/form-section";
import { CountryMultiSelect, SectorMultiSelect } from "@/components/admin/market-selects";
import { MultiSelectField } from "@/components/admin/multi-select-field";
import { AdminPostContentEditor } from "@/components/admin/post-content-editor";
import { PostHistoryViewer } from "./_components/post-history-viewer";
import { AdminRichTextEditor } from "@/components/shared/rich-text-editor";
import Image from "next/image";
import { PermissionGate } from "@/components/shared/permission-gate";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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
import type { Post } from "@/api/vcci-news/models/post";
import {
  type TagItem,
} from "@/api/vcci-news/types/tag";
import {
  useGetApiV10PostId,
  usePostApiV10Post,
  usePostApiV10PostIdSubmit,
  usePutApiV10PostId,
} from "@/api/vcci-news/endpoints/post";
import {
  useDeleteApiV10PostTagPostId,
  useGetApiV10PostTagPostId,
  usePostApiV10PostTagPostIdBulk,
} from "@/api/vcci-news/endpoints/post-tag";
import {
  useGetApiV10Tag,
  usePostApiV10TagIds,
} from "@/api/vcci-news/endpoints/tag";
import {
  type AdminMediaItem,
  type AdminNewsFormValues,
} from "@/api/vcci-news/types/post";
import {
  cloneAdminNewsFormValues,
  mapPostRowToAdminNewsItem,
} from "@/lib/utils/admin-news";
import { toCmsSlug } from "@/lib/utils/cms-slug";
import { toIsoWithLocalOffset } from "@/lib/utils/datetime";
import {
  POST_LANGUAGE_OPTIONS,
} from "./_components/constants";
import { DateTimePicker } from "@/components/shared/date-time-picker";
import { DraftRestoreDialog } from "./_components/draft-restore-dialog";
import { PostPreviewDialog } from "./_components/post-preview-dialog";
import { hasEventPage, usePostPageOptions } from "./_components/use-post-page-options";
import { NewsFormLoadingState } from "./_components/news-form-loading-state";
import { isUuid, toImageRef } from "./_components/utils";
import useNewsDraftStore, { type NewsDraftData } from "@/store/useNewsDraftStore";

const NO_PAGE_IDS: string[] = [];
const POST_FORM_PATH = "/admin/news";
const EVENT_POST_FORM_PATH = "/admin/news-events";

export default function AdminNewsDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const newsId = String(params.id ?? "");
  const returnPath = searchParams.get("returnTo") || POST_FORM_PATH;

  const router = useRouter();
  const isCreate = !newsId || newsId === "new";
  const backPath = returnPath;
  const [allTags, setAllTags] = useState<TagItem[]>([]);
  const [form, setForm] = useState<AdminNewsFormValues | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingInitialData, setIsLoadingInitialData] = useState(true);
  const [isMissingPost, setIsMissingPost] = useState(false);
  const [postTagNames, setPostTagNames] = useState<string[]>([]);

  // Orval hooks
  const {
    options: pageConfigOptions,
    allPages,
    isLoading: isLoadingPageConfigs,
  } = usePostPageOptions("news", form?.page_config_ids ?? NO_PAGE_IDS);
  const presetPageConfigId = searchParams.get("pageConfigId")?.trim() ?? "";
  const presetCountryId = searchParams.get("countryId")?.trim() ?? "";
  const { data: tagsResponse, isLoading: isLoadingAllTags } = useGetApiV10Tag({
    page: 1,
    pageSize: 1000,
    sortField: "name",
    sortOrder: "asc",
  });
  const postDetailQuery = useGetApiV10PostId(
    newsId || "",
    { includeUnpublished: true },
    {
      query: { enabled: !isCreate && Boolean(newsId) },
    },
  );
  const postTagsQuery = useGetApiV10PostTagPostId(
    !isCreate && newsId ? newsId : "",
    undefined,
    {
      query: { enabled: !isCreate && Boolean(newsId) },
    },
  );
  // Gửi khi tag chưa tải xong sẽ ghi đè mất tag của bài
  const isLoadingTags = isLoadingAllTags || postTagsQuery.isLoading;
  const { mutateAsync: fetchTagsByIds } = usePostApiV10TagIds();
  const { mutateAsync: createPost, isPending: isCreatingPost } = usePostApiV10Post();
  const { mutateAsync: updatePost, isPending: isUpdatingPost } = usePutApiV10PostId();
  const { mutateAsync: submitForReview, isPending: isSubmittingForReview } = usePostApiV10PostIdSubmit();
  const { mutateAsync: deletePostTag } = useDeleteApiV10PostTagPostId();
  const { mutateAsync: bulkAddPostTags } = usePostApiV10PostTagPostIdBulk();

  const linkedPost = (postDetailQuery.data as { responseData?: Post } | undefined)?.responseData;
  const originalPageIds = useMemo(() => (linkedPost?.page_configs ?? []).map((page) => page.id ?? ""), [linkedPost]);
  const isEventPost = !linkedPost || isLoadingPageConfigs ? null : hasEventPage(originalPageIds, allPages);
  const searchQueryString = searchParams.toString();

  useEffect(() => {
    if (isEventPost !== true) return;
    router.replace(`${EVENT_POST_FORM_PATH}/${newsId}${searchQueryString ? `?${searchQueryString}` : ""}`);
  }, [isEventPost, newsId, router, searchQueryString]);

  // Draft auto-save (create mode only)
  const draftHasHydrated = useNewsDraftStore((s) => s._hasHydrated);
  const getDraftIfFresh = useNewsDraftStore((s) => s.getDraftIfFresh);
  const saveDraft = useNewsDraftStore((s) => s.saveDraft);
  const clearDraft = useNewsDraftStore((s) => s.clearDraft);
  const [showDraftDialog, setShowDraftDialog] = useState(false);
  const [pendingDraft, setPendingDraft] = useState<NewsDraftData | null>(null);
  const draftRestoredRef = useRef(false);

  // Sync tag list from orval query
  useEffect(() => {
    const nextTagsResult = (tagsResponse?.responseData ?? {}) as { rows?: TagItem[] };
    setAllTags(nextTagsResult.rows ?? []);
  }, [tagsResponse]);

  // Resolve tag names for current post
  useEffect(() => {
    if (isCreate || !newsId) {
      setPostTagNames([]);
      return;
    }
    const tagsResult = (postTagsQuery.data?.responseData ?? {}) as { rows?: { tag_id?: string }[] };
    const tagIds = (tagsResult.rows ?? []).map(r => r.tag_id).filter(Boolean) as string[];
    if (tagIds.length === 0) {
      setPostTagNames([]);
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const response = await fetchTagsByIds({ data: { tag_ids: tagIds } });
        const tags = (response.responseData ?? []) as TagItem[];
        if (!cancelled) setPostTagNames(tags.map((t) => t.name));
      } catch {
        if (!cancelled) setPostTagNames([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isCreate, newsId, postTagsQuery.data, fetchTagsByIds]);

  // Build form from post detail query
  useEffect(() => {
    if (isCreate) {
      const now = new Date().toISOString();
      setForm({
        ...cloneAdminNewsFormValues(),
        type: "tintuc",
        page_config_ids: presetPageConfigId ? [presetPageConfigId] : [],
        country_ids: presetCountryId ? [presetCountryId] : [],
        created_at: now,
        updated_at: now,
      });
      setIsMissingPost(false);
      setIsLoadingInitialData(false);
      return;
    }

    if (!newsId || postDetailQuery.isLoading || !postDetailQuery.data) return;

    const post = ((postDetailQuery.data as { responseData?: unknown })?.responseData ?? null) as any;
    if (!post) {
      setIsMissingPost(true);
      setForm(null);
      setIsLoadingInitialData(false);
      return;
    }

    const currentItem = mapPostRowToAdminNewsItem(post, postTagNames);

    setIsMissingPost(false);
    const nextForm = cloneAdminNewsFormValues(currentItem);
    setForm(nextForm);
    setIsLoadingInitialData(false);
  }, [isCreate, newsId, postDetailQuery.data, postDetailQuery.isLoading, postTagNames, presetPageConfigId, presetCountryId]);

  // Check draft sau khi load xong + store hydrated — chỉ hỏi 1 lần
  useEffect(() => {
    if (!isCreate || isLoadingInitialData || !draftHasHydrated || draftRestoredRef.current) return;
    draftRestoredRef.current = true;
    const freshDraft = getDraftIfFresh();
    if (freshDraft) {
      setPendingDraft(freshDraft);
      setShowDraftDialog(true);
    }
  }, [isCreate, isLoadingInitialData, draftHasHydrated, getDraftIfFresh]);

  // Auto-save draft (debounce 800ms) — chỉ create mode, bỏ qua khi đang mở dialog
  useEffect(() => {
    if (!isCreate || !form || showDraftDialog) return;
    const timer = setTimeout(() => {
      saveDraft({ form });
    }, 800);
    return () => clearTimeout(timer);
  }, [form, isCreate, showDraftDialog, saveDraft]);

  const handleRestoreDraft = useCallback(() => {
    if (!pendingDraft?.form) return;
    // Deep clone để tránh tham chiếu chung giữa store và state
    const restored = JSON.parse(JSON.stringify(pendingDraft.form)) as AdminNewsFormValues;
    restored.page_config_ids = Array.isArray(restored.page_config_ids) ? restored.page_config_ids : [];
    // Bản nháp lưu trước khi có nhóm Thị trường không có các trường này
    restored.country_ids = restored.country_ids ?? [];
    restored.sector_ids = restored.sector_ids ?? [];
    if (presetCountryId && !restored.country_ids.includes(presetCountryId)) {
      restored.country_ids.push(presetCountryId);
    }
    // Bản nháp cũ có thể còn loại "bài viết trang"; bài tạo mới luôn là tin tức
    restored.type = "tintuc";
    setForm(restored);
    setShowDraftDialog(false);
    setPendingDraft(null);
    toast.success("Đã khôi phục bản nháp");
  }, [pendingDraft, presetCountryId]);

  const handleDiscardDraft = useCallback(() => {
    clearDraft();
    setShowDraftDialog(false);
    setPendingDraft(null);
  }, [clearDraft]);

  const searchTagOptions = useMemo(
    () => allTags.map((item) => ({ value: item.name, label: item.name })),
    [allTags],
  );

  const selectedTagIds = useMemo(() => {
    if (form?.type !== "tintuc") return [];

    const tagMap = new Map(
      allTags.map((item) => [item.name.trim().toLowerCase(), item.id] as const),
    );

    return form?.tagsearch_values
      .map((name) => tagMap.get(name.trim().toLowerCase()))
      .filter((value): value is string => Boolean(value)) ?? [];
  }, [allTags, form?.tagsearch_values, form?.type]);

  const handleField = <K extends keyof AdminNewsFormValues>(
    key: K,
    value: AdminNewsFormValues[K],
  ) => {
    setForm((current) => {
      if (!current) return current;
      return { ...current, [key]: value };
    });
  };

  const handleTitleChange = (value: string) => {
    setForm((current) => {
      if (!current) return current;

      return {
        ...current,
        title: value,
        slug: toCmsSlug(value),
      };
    });
  };

  const handlePageConfigsChange = (values: string[]) => {
    handleField("page_config_ids", values);
  };

  const handleThumbnailSelect = (item: AdminMediaItem) => {
    handleField("thumbnail", toImageRef(item));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form || isSubmitting || isCreatingPost || isUpdatingPost || isSubmittingForReview) return;

    if (!form.title.trim()) {
      toast.error("Tiêu đề bài viết là bắt buộc");
      return;
    }

    if (!form.slug.trim()) {
      toast.error("Slug bài viết là bắt buộc");
      return;
    }

    if (form.page_config_ids.length === 0) {
      toast.error("Vui lòng chọn trang hiển thị");
      return;
    }

    setIsSubmitting(true);

    const tagIds = form.type === "baiviettrang" ? [] : selectedTagIds;

    try {
      const payload = {
        title: form.title.trim(),
        slug: toCmsSlug(form.slug.trim()),
        summary: form.summary,
        // Form không còn chọn loại: bài mới là "news", bài "page" cũ giữ nguyên loại khi sửa
        type: form.type === "baiviettrang" ? "page" : "news",
        language: form.language,
        content: form.summary || "",
        page_config_ids: form.page_config_ids,
        country_ids: form.country_ids,
        sector_ids: form.sector_ids,
        thumbnail_id: form.thumbnail && isUuid(form.thumbnail.id) ? form.thumbnail.id : null,
        is_featured: form.type === "tintuc" ? form.is_featured : false,
        is_hidden: form.is_hidden,
        is_active: !form.is_hidden,
        published_at: toIsoWithLocalOffset(form.published_at),
        expired_at: toIsoWithLocalOffset(form.expired_at),
        release_mode: form.published_at ? "SCHEDULED" : "NOW",
        content_structure: {
          post_content: form.post_content.map((section, index) => ({
            ...section,
            position: index + 1,
          })),
        },
      };

      if (isCreate) {
        const response = await createPost({ data: payload as any });
        const created = (response.responseData ?? {}) as { id?: string };
        if (created.id && tagIds.length > 0) {
          await bulkAddPostTags({ postId: created.id, data: { tag_ids: tagIds } });
        }
      } else if (newsId) {
        await updatePost({ id: newsId, data: payload as any });
        // Xóa tags cũ rồi bulk add tags mới
        const currentRes = await postTagsQuery.refetch();
        const currentResult = (currentRes.data?.responseData ?? {}) as { rows?: { tag_id?: string }[] };
        const currentTagIds = (currentResult.rows ?? []).map(r => r.tag_id).filter(Boolean) as string[];
        await Promise.all(currentTagIds.map(tagId => deletePostTag({ postId: newsId, params: { tag_id: tagId } })));
        if (tagIds.length > 0) {
          await bulkAddPostTags({ postId: newsId, data: { tag_ids: tagIds } });
        }
        if (form.status === "draft" || form.status === "rejected") {
          await submitForReview({ id: newsId });
        }
      }

      const needsResubmit = !isCreate && (form.status === "draft" || form.status === "rejected");
      toast.success(
        isCreate
          ? "Đã tạo bài viết và gửi duyệt"
          : needsResubmit
            ? "Đã cập nhật và gửi duyệt lại bài viết"
            : "Đã cập nhật bài viết",
      );
      if (isCreate) {
        clearDraft();
      }
      router.push(backPath);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể lưu bài viết");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingInitialData) {
    return <NewsFormLoadingState />;
  }

  if (isMissingPost && !isCreate) {
    return (
      <div className="rounded-2xl border border-[#063e8e]/15 bg-white px-6 py-12 text-center">
        <p className="text-lg font-semibold text-[#163b73]">Không tìm thấy bài viết</p>
        <p className="mt-2 text-sm text-gray-700">
          Bài viết không tồn tại trong dữ liệu hiện tại.
        </p>
        <Button
          asChild
          className="mt-5"
        >
          <Link href={backPath}>Quay lại danh sách</Link>
        </Button>
      </div>
    );
  }

  if (!isCreate && isEventPost !== false) {
    return <NewsFormLoadingState />;
  }

  if (!form) {
    return (
      <div className="rounded-2xl border border-[#063e8e]/15 bg-white px-6 py-12 text-center text-sm text-gray-700">
        Đang tải dữ liệu...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          asChild
          className="text-gray-700"
        >
          <Link href={backPath}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-lg font-semibold text-[#163b73]">
          {isCreate ? "Tạo bài viết" : "Chỉnh sửa bài viết"}
        </h1>
        {!isCreate ? (
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            {form.status === "pending" ? (
              <span className="text-sm text-gray-500">Bài viết đang chờ người có quyền duyệt xử lý.</span>
            ) : null}
            {form.status === "published" ? (
              <span className="text-sm text-[#16803d]">Bài viết đã được xuất bản.</span>
            ) : null}
          </div>
        ) : null}
      </div>

      {!isCreate && form.status === "rejected" ? (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Bài viết đã bị từ chối</AlertTitle>
          <AlertDescription>
            <p>Bài viết đã bị từ chối và có thể chỉnh sửa để gửi duyệt lại.</p>
            {form.rejection_reason ? (
              <p className="mt-1">Lý do: {form.rejection_reason}</p>
            ) : null}
          </AlertDescription>
        </Alert>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
          {/* Cột chính: nội dung bài viết */}
          <div className="min-w-0 space-y-5">
            <FormSection
              title="Phân loại"
              description="Chọn trang mà bài viết sẽ xuất hiện và tag để người đọc tìm kiếm."
            >
              <div className="space-y-5">
                <MultiSelectField
                  label="Trang hiển thị"
                  required
                  isLoading={isLoadingPageConfigs}
                  values={form.page_config_ids}
                  options={pageConfigOptions.map((option) => ({ value: option.id, label: option.name, hint: option.path }))}
                  onChange={handlePageConfigsChange}
                  primaryLabel="trang chính"
                  helpText="★ là trang chính, dùng cho breadcrumb và nhãn bài viết. Bấm vào trang khác để đổi."
                  addLabel="Thêm trang"
                  searchPlaceholder="Tìm theo tên hoặc đường dẫn trang"
                  emptyText="Chưa có trang nào."
                />

                {form.type === "tintuc" ? (
                  <MultiSelectField
                    label="Tag tìm kiếm"
                    values={form.tagsearch_values}
                    options={searchTagOptions}
                    isLoading={isLoadingTags}
                    onChange={(values) => handleField("tagsearch_values", values)}
                    addLabel="Thêm tag"
                    searchPlaceholder="Tìm tag theo tên"
                    emptyText="Chưa có tag nào. Hãy tạo tag trong mục quản lý tag trước."
                  />
                ) : null}
              </div>
            </FormSection>

            {form.type === "tintuc" ? (
              <FormSection
                title="Thị trường"
                description="Bài sẽ tự hiện trong hồ sơ của các quốc gia được chọn, vẫn dùng đường dẫn gốc của bài. Không bắt buộc."
              >
                <div className="space-y-5">
                  <CountryMultiSelect
                    values={form.country_ids}
                    selected={linkedPost?.countries}
                    onChange={(values) => handleField("country_ids", values)}
                  />
                  <SectorMultiSelect
                    values={form.sector_ids}
                    selected={linkedPost?.sectors}
                    onChange={(values) => handleField("sector_ids", values)}
                  />
                </div>
              </FormSection>
            ) : null}

            <FormSection title="Thông tin cơ bản">
              <div className="space-y-4">
                <div>
                  <Label className="mb-1.5 block">
                    Tiêu đề <span
                      className="text-red-600">*</span>
                  </Label>
                  <Input
                    value={form.title}
                    onChange={(event) => handleTitleChange(event.target.value)}
                    placeholder="Nhập tiêu đề bài viết"
                  />
                </div>

                <div>
                  <Label className="mb-1.5 block">
                    Slug <span
                      className="text-red-600">*</span>
                  </Label>
                  <div className="flex items-center">
                    <span className="flex h-10 shrink-0 items-center rounded-l-lg border border-r-0 border-[#063e8e]/15 bg-[#f8fbff] px-3 font-mono text-sm text-gray-500 shadow-sm">
                      /
                    </span>
                    <Input
                      value={form.slug}
                      onChange={(event) => handleField("slug", event.target.value)}
                      placeholder="slug-bai-viet"
                      className="rounded-l-none font-mono"
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    Đường dẫn bài viết là /&lt;slug&gt;. Bài tin tức không được trùng đường dẫn trang.
                  </p>
                </div>

                <div>
                  <Label className="mb-1.5 block">Tóm tắt</Label>
                  <AdminRichTextEditor
                    value={form.summary}
                    onChange={(value) => handleField("summary", value)}
                    placeholder="Nhập tóm tắt bài viết"
                    minHeight={180}
                  />
                </div>
              </div>
            </FormSection>

            <FormSection
              title="Nội dung bài viết"
              description="Thêm section văn bản và hình ảnh theo đúng cấu trúc nội dung mong muốn."
            >
              <AdminPostContentEditor
                sections={form.post_content}
                onChange={(sections) => handleField("post_content", sections)}
              />
            </FormSection>
          </div>

          {/* Cột phải: cài đặt xuất bản */}
          <div className="min-w-0 space-y-5">
            <FormSection title="Xuất bản">
              <div className="space-y-4">
                <div className="rounded-xl bg-[#063e8e]/[0.04] px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        Trạng thái hiển thị
                      </p>
                    </div>
                    <Switch
                      checked={!form.is_hidden}
                      onCheckedChange={(checked) => handleField("is_hidden", !checked)}
                    />
                  </div>
                </div>

                {form.type === "tintuc" ? (
                  <div className="rounded-xl border border-[#063e8e]/15 bg-[#063e8e]/[0.02] px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Tin nổi bật</p>
                      </div>
                      <Switch
                        checked={form.is_featured}
                        onCheckedChange={(checked) => handleField("is_featured", checked)}
                      />
                    </div>
                  </div>
                ) : null}

                <div>
                  <Label className="mb-1.5 block">
                    Ngôn ngữ <span
                      className="text-red-600">*</span>
                  </Label>
                  <Select
                    value={form.language}
                    onValueChange={(value) => handleField("language", value as AdminNewsFormValues["language"])}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {POST_LANGUAGE_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="mt-1 text-xs text-gray-500">Bài chỉ hiển thị ở phiên bản website cùng ngôn ngữ.</p>
                </div>

                <div>
                  <Label className="mb-1.5 block">Ngày xuất bản</Label>
                  <DateTimePicker
                    value={form.published_at}
                    onChange={(value) => handleField("published_at", value)}
                  />
                </div>

                <div>
                  <Label className="mb-1.5 block">Ngày hết hạn</Label>
                  <DateTimePicker
                    value={form.expired_at}
                    onChange={(value) => handleField("expired_at", value)}
                  />
                </div>

                {!isCreate ? (
                  <dl className="space-y-1.5 border-t border-[#063e8e]/10 pt-4 text-sm">
                    <div className="flex justify-between gap-3">
                      <dt className="text-gray-500">Ngày tạo</dt>
                      <dd className="text-gray-700">
                        {form.created_at ? dayjs(form.created_at).format("DD/MM/YYYY HH:mm") : "—"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-gray-500">Ngày cập nhật</dt>
                      <dd className="text-gray-700">
                        {form.updated_at ? dayjs(form.updated_at).format("DD/MM/YYYY HH:mm") : "—"}
                      </dd>
                    </div>
                  </dl>
                ) : null}
              </div>
            </FormSection>

            <FormSection title="Hình ảnh đại diện">
              <div className="space-y-3">
                <div className="relative overflow-hidden rounded-xl border border-[#063e8e]/15 bg-white">
                  <div className="relative aspect-[3/2]">
                    {form.thumbnail ? (
                      <Image
                        src={form.thumbnail.url}
                        alt={form.thumbnail.alt || form.thumbnail.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center px-6 text-center text-sm text-gray-700">
                        Chưa chọn ảnh đại diện
                      </div>
                    )}
                  </div>

                  {form.thumbnail ? (
                    <button
                      type="button"
                      onClick={() => handleField("thumbnail", null)}
                      className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-gray-700 shadow-sm transition hover:text-red-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPickerOpen(true)}
                  className="w-full text-gray-700"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  {form.thumbnail ? "Đổi hình đại diện" : "Chọn hình đại diện"}
                </Button>
              </div>
            </FormSection>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            asChild
            className="text-gray-700"
          >
            <Link href={backPath}>Hủy</Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsPreviewOpen(true)}
            disabled={isLoadingPageConfigs}
          >
            <Eye className="mr-2 h-4 w-4" />
            Xem trước
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting || isSubmittingForReview || isLoadingTags}
          >
            {isCreate || form.status === "draft" || form.status === "rejected" ? (
              <Send className="mr-2 h-4 w-4" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            {isSubmitting || isSubmittingForReview
              ? "Đang gửi duyệt..."
              : isCreate || form.status === "draft" || form.status === "rejected"
                ? "Gửi duyệt"
                : "Cập nhật bài viết"}
          </Button>
        </div>
      </form>

      <PostPreviewDialog
        open={isPreviewOpen}
        form={form}
        pageConfigs={pageConfigOptions}
        onOpenChange={setIsPreviewOpen}
      />

      <AdminImagePicker
        open={pickerOpen}
        selectedId={form.thumbnail?.id}
        onOpenChange={setPickerOpen}
        onSelect={handleThumbnailSelect}
      />

      {!isCreate && newsId && (
        <PermissionGate module="POSTS" action="READ">
          <PostHistoryViewer postId={newsId} />
        </PermissionGate>
      )}

      <DraftRestoreDialog
        open={showDraftDialog}
        draft={pendingDraft}
        onRestore={handleRestoreDraft}
        onDiscard={handleDiscardDraft}
      />
    </div>
  );
}
