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
import { AdminPostContentEditor } from "@/components/admin/post-content-editor";
import { PostHistoryViewer } from "../../news/[id]/_components/post-history-viewer";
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
  useGetApiV10PostId,
  usePostApiV10Post,
  usePostApiV10PostIdSubmit,
  usePutApiV10PostId,
} from "@/api/vcci-news/endpoints/post";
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
} from "../../news/[id]/_components/constants";
import { DateTimePicker } from "@/components/shared/date-time-picker";
import { EventInfoSection } from "./_components/event-info-section";
import { DraftRestoreDialog } from "../../news/[id]/_components/draft-restore-dialog";
import { PostPreviewDialog } from "../../news/[id]/_components/post-preview-dialog";
import { EventPagePicker } from "./_components/event-page-picker";
import { hasEventPage, usePostPageOptions } from "../../news/[id]/_components/use-post-page-options";
import { NewsFormLoadingState } from "../../news/[id]/_components/news-form-loading-state";
import { isUuid, toImageRef } from "../../news/[id]/_components/utils";
import { useEventDraftStore, type NewsDraftData } from "@/store/useNewsDraftStore";

const NO_PAGE_IDS: string[] = [];
const POST_FORM_PATH = "/admin/news-events";
const NEWS_POST_FORM_PATH = "/admin/news";

export default function AdminNewsEventsDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const newsId = String(params.id ?? "");
  const returnPath = searchParams.get("returnTo") || POST_FORM_PATH;

  const router = useRouter();
  const isCreate = !newsId || newsId === "new";
  const backPath = returnPath;
  const [form, setForm] = useState<AdminNewsFormValues | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingInitialData, setIsLoadingInitialData] = useState(true);
  const [isMissingPost, setIsMissingPost] = useState(false);

  const {
    options: pageConfigOptions,
    allPages,
    isLoading: isLoadingPageConfigs,
  } = usePostPageOptions("event", form?.page_config_ids ?? NO_PAGE_IDS);
  const presetPageConfigId = searchParams.get("pageConfigId")?.trim() ?? "";
  const postDetailQuery = useGetApiV10PostId(
    newsId || "",
    { includeUnpublished: true },
    {
      query: { enabled: !isCreate && Boolean(newsId) },
    },
  );
  const { mutateAsync: createPost, isPending: isCreatingPost } = usePostApiV10Post();
  const { mutateAsync: updatePost, isPending: isUpdatingPost } = usePutApiV10PostId();
  const { mutateAsync: submitForReview, isPending: isSubmittingForReview } = usePostApiV10PostIdSubmit();

  const linkedPost = (postDetailQuery.data as { responseData?: Post } | undefined)?.responseData;
  const originalPageIds = useMemo(() => (linkedPost?.page_configs ?? []).map((page) => page.id ?? ""), [linkedPost]);
  const isNewsPost = !linkedPost || isLoadingPageConfigs ? null : !hasEventPage(originalPageIds, allPages);
  const searchQueryString = searchParams.toString();

  useEffect(() => {
    if (isNewsPost !== true) return;
    router.replace(`${NEWS_POST_FORM_PATH}/${newsId}${searchQueryString ? `?${searchQueryString}` : ""}`);
  }, [isNewsPost, newsId, router, searchQueryString]);

  const draftHasHydrated = useEventDraftStore((s) => s._hasHydrated);
  const getDraftIfFresh = useEventDraftStore((s) => s.getDraftIfFresh);
  const saveDraft = useEventDraftStore((s) => s.saveDraft);
  const clearDraft = useEventDraftStore((s) => s.clearDraft);
  const [showDraftDialog, setShowDraftDialog] = useState(false);
  const [pendingDraft, setPendingDraft] = useState<NewsDraftData | null>(null);
  const draftRestoredRef = useRef(false);

  useEffect(() => {
    if (isCreate) {
      const now = new Date().toISOString();
      setForm({
        ...cloneAdminNewsFormValues(),
        type: "tintuc",
        page_config_ids: presetPageConfigId ? [presetPageConfigId] : [],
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

    const currentItem = mapPostRowToAdminNewsItem(post);

    setIsMissingPost(false);
    const nextForm = cloneAdminNewsFormValues(currentItem);
    setForm(nextForm);
    setIsLoadingInitialData(false);
  }, [isCreate, newsId, postDetailQuery.data, postDetailQuery.isLoading, presetPageConfigId]);

  useEffect(() => {
    if (!isCreate || isLoadingInitialData || !draftHasHydrated || draftRestoredRef.current) return;
    draftRestoredRef.current = true;
    const freshDraft = getDraftIfFresh();
    if (freshDraft) {
      setPendingDraft(freshDraft);
      setShowDraftDialog(true);
    }
  }, [isCreate, isLoadingInitialData, draftHasHydrated, getDraftIfFresh]);

  useEffect(() => {
    if (!isCreate || !form || showDraftDialog) return;
    const timer = setTimeout(() => {
      saveDraft({ form });
    }, 800);
    return () => clearTimeout(timer);
  }, [form, isCreate, showDraftDialog, saveDraft]);

  const handleRestoreDraft = useCallback(() => {
    if (!pendingDraft?.form) return;
    const restored = JSON.parse(JSON.stringify(pendingDraft.form)) as AdminNewsFormValues;
    restored.page_config_ids = Array.isArray(restored.page_config_ids) ? restored.page_config_ids : [];
    restored.event_dates = restored.event_dates ?? [];
    restored.type = "tintuc";
    setForm(restored);
    setShowDraftDialog(false);
    setPendingDraft(null);
    toast.success("Đã khôi phục bản nháp");
  }, [pendingDraft]);

  const handleDiscardDraft = useCallback(() => {
    clearDraft();
    setShowDraftDialog(false);
    setPendingDraft(null);
  }, [clearDraft]);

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

  const selectedPagePaths = useMemo(
    () =>
      pageConfigOptions
        .filter((option) => form?.page_config_ids.includes(option.id))
        .map((option) => option.path),
    [form?.page_config_ids, pageConfigOptions],
  );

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
      toast.error("Tiêu đề sự kiện là bắt buộc");
      return;
    }

    if (!form.slug.trim()) {
      toast.error("Slug sự kiện là bắt buộc");
      return;
    }

    if (form.page_config_ids.length === 0) {
      toast.error("Vui lòng chọn trang hiển thị");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        title: form.title.trim(),
        slug: toCmsSlug(form.slug.trim()),
        summary: form.summary,
        type: form.type === "baiviettrang" ? "page" : "news",
        language: form.language,
        content: form.summary || "",
        page_config_ids: form.page_config_ids,
        thumbnail_id: form.thumbnail && isUuid(form.thumbnail.id) ? form.thumbnail.id : null,
        is_hidden: form.is_hidden,
        is_active: !form.is_hidden,
        published_at: toIsoWithLocalOffset(form.published_at),
        expired_at: toIsoWithLocalOffset(form.expired_at),
        started_at: toIsoWithLocalOffset(form.started_at),
        ended_at: toIsoWithLocalOffset(form.ended_at),
        registration_deadline: toIsoWithLocalOffset(form.registration_deadline),
        location: form.location.trim() || null,
        participation_fee: form.participation_fee.trim() || null,
        event_dates: (form.event_dates ?? []).length > 0 ? form.event_dates : null,
        release_mode: form.published_at ? "SCHEDULED" : "NOW",
        content_structure: {
          post_content: form.post_content.map((section, index) => ({
            ...section,
            position: index + 1,
          })),
        },
      };

      if (isCreate) {
        await createPost({ data: payload as any });
      } else if (newsId) {
        await updatePost({ id: newsId, data: payload as any });
        if (form.status === "draft" || form.status === "rejected") {
          await submitForReview({ id: newsId });
        }
      }

      const needsResubmit = !isCreate && (form.status === "draft" || form.status === "rejected");
      toast.success(
        isCreate
          ? "Đã tạo sự kiện và gửi duyệt"
          : needsResubmit
            ? "Đã cập nhật và gửi duyệt lại sự kiện"
            : "Đã cập nhật sự kiện",
      );
      if (isCreate) {
        clearDraft();
      }
      router.push(backPath);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể lưu sự kiện");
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
        <p className="text-lg font-semibold text-[#163b73]">Không tìm thấy sự kiện</p>
        <p className="mt-2 text-sm text-gray-700">
          Sự kiện không tồn tại trong dữ liệu hiện tại.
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

  if (!isCreate && isNewsPost !== false) {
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
          {isCreate ? "Tạo sự kiện" : "Chỉnh sửa sự kiện"}
        </h1>
        {!isCreate ? (
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            {form.status === "pending" ? (
              <span className="text-sm text-gray-500">Sự kiện đang chờ người có quyền duyệt xử lý.</span>
            ) : null}
            {form.status === "published" ? (
              <span className="text-sm text-[#16803d]">Sự kiện đã được xuất bản.</span>
            ) : null}
          </div>
        ) : null}
      </div>

      {!isCreate && form.status === "rejected" ? (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Sự kiện đã bị từ chối</AlertTitle>
          <AlertDescription>
            <p>Sự kiện đã bị từ chối và có thể chỉnh sửa để gửi duyệt lại.</p>
            {form.rejection_reason ? (
              <p className="mt-1">Lý do: {form.rejection_reason}</p>
            ) : null}
          </AlertDescription>
        </Alert>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0 space-y-5">
            <FormSection
              title="Phân loại"
              description="Chọn trang mà sự kiện sẽ xuất hiện."
            >
              <EventPagePicker
                values={form.page_config_ids}
                onChange={handlePageConfigsChange}
                options={pageConfigOptions}
                isLoading={isLoadingPageConfigs}
              />
            </FormSection>

            <EventInfoSection
              form={form}
              pagePaths={selectedPagePaths}
              onFieldChange={handleField}
            />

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
                    placeholder="Nhập tiêu đề sự kiện"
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
                      placeholder="slug-su-kien"
                      className="rounded-l-none font-mono"
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    Đường dẫn sự kiện là /&lt;slug&gt;. Không được trùng đường dẫn trang.
                  </p>
                </div>

                <div>
                  <Label className="mb-1.5 block">Tóm tắt</Label>
                  <AdminRichTextEditor
                    value={form.summary}
                    onChange={(value) => handleField("summary", value)}
                    placeholder="Nhập tóm tắt sự kiện"
                    minHeight={180}
                  />
                </div>
              </div>
            </FormSection>

            <FormSection
              title="Nội dung sự kiện"
              description="Thêm section văn bản và hình ảnh theo đúng cấu trúc nội dung mong muốn."
            >
              <AdminPostContentEditor
                sections={form.post_content}
                onChange={(sections) => handleField("post_content", sections)}
              />
            </FormSection>
          </div>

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
            disabled={isSubmitting || isSubmittingForReview}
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
                : "Cập nhật sự kiện"}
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
