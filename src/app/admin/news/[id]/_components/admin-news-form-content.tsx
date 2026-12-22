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
import { ArrowLeft, Save, Send, Upload, X, Calendar as CalendarIcon, Plus, Check, ChevronsUpDown, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { AdminImagePicker } from "@/components/admin/image-picker";
import { AdminPostContentEditor } from "@/components/admin/post-content-editor";
import { PostHistoryViewer } from "./post-history-viewer";
import { AdminRichTextEditor } from "@/components/shared/rich-text-editor";
import Image from "next/image";
import { PermissionGate } from "@/components/shared/permission-gate";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Command, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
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
import { useGetApiV10EventAddress } from "@/api/vcci-news/endpoints/event-address";
import {
  ADMIN_NEWS_TYPE_OPTIONS,
  type AdminMediaItem,
  type AdminNewsFormValues,
} from "@/api/vcci-news/types/post";
import {
  cloneAdminNewsFormValues,
  mapPostRowToAdminNewsItem,
  resolveAdminNewsType,
} from "@/lib/utils/admin-news";
import { toCmsSlug } from "@/lib/utils/cms-slug";
import { toIsoWithLocalOffset } from "@/lib/utils/datetime";
import {
  getPostStatusBadgeVariant,
  getPostStatusLabel,
} from "@/lib/utils/post-status";
import { usePageConfigOptions } from "../../../page-config/_components/use-page-config-options";
import {
  readOnlyFieldClassName,
  SEARCH_TAG_VISIBLE_LIMIT,
  POST_LANGUAGE_OPTIONS,
} from "./constants";
import { DateTimePicker } from "@/components/shared/date-time-picker";
import { EventDatesDatePicker } from "./event-dates-date-picker";
import { EventAddressManagerDialog } from "./event-address-manager-dialog";
import { DraftRestoreDialog } from "./draft-restore-dialog";
import { FormSection } from "./form-section";
import { PageConfigMultiPicker } from "./page-config-multi-picker";
import { NewsFormLoadingState } from "./news-form-loading-state";
import { isUuid, toImageRef } from "./utils";
import useNewsDraftStore, { type NewsDraftData } from "@/store/useNewsDraftStore";

type EventDateFieldKey = "started_at" | "ended_at" | "registration_deadline";

const EMPTY_EVENT_DATE_FIELD_FLAGS: Record<EventDateFieldKey, boolean> = {
  started_at: false,
  ended_at: false,
  registration_deadline: false,
};

function getEventDateFieldFlags(
  form: Pick<AdminNewsFormValues, EventDateFieldKey>,
): Record<EventDateFieldKey, boolean> {
  return {
    started_at: Boolean(form.started_at),
    ended_at: Boolean(form.ended_at),
    registration_deadline: Boolean(form.registration_deadline),
  };
}

function OptionalEventDateField({
  id,
  label,
  enabled,
  value,
  onChange,
  onEnabledChange,
}: {
  id: string;
  label: string;
  enabled: boolean;
  value: string;
  onChange: (value: string) => void;
  onEnabledChange: (enabled: boolean) => void;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-2">
        <Checkbox
          id={id}
          checked={enabled}
          onCheckedChange={(checked) => onEnabledChange(checked === true)}
        />
        <Label
          htmlFor={id}
          className={`cursor-pointer ${enabled ? "text-gray-700" : "text-gray-500"}`}
        >
          {label}
        </Label>
      </div>
      <fieldset
        disabled={!enabled}
        className={`m-0 min-w-0 border-0 p-0 ${enabled ? "" : "opacity-50"}`}
      >
        <DateTimePicker value={value} onChange={onChange} />
      </fieldset>
    </div>
  );
}

export function AdminNewsFormContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const newsId = String(params.id ?? "");
  const returnPath = searchParams.get("returnTo") || "/admin/news";

  const router = useRouter();
  const isCreate = !newsId || newsId === "new";
  const backPath = returnPath;
  const [allTags, setAllTags] = useState<TagItem[]>([]);
  const [form, setForm] = useState<AdminNewsFormValues | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [tagSearch, setTagSearch] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingInitialData, setIsLoadingInitialData] = useState(true);
  const [isMissingPost, setIsMissingPost] = useState(false);
  const [useEventDates, setUseEventDates] = useState(false);
  const [enabledEventDateFields, setEnabledEventDateFields] = useState<
    Record<EventDateFieldKey, boolean>
  >(EMPTY_EVENT_DATE_FIELD_FLAGS);
  const [isAddressManagerOpen, setIsAddressManagerOpen] = useState(false);
  const [isAddressSuggestOpen, setIsAddressSuggestOpen] = useState(false);
  const [postTagNames, setPostTagNames] = useState<string[]>([]);

  const eventAddressesQuery = useGetApiV10EventAddress({
    page: 1,
    pageSize: 100,
    sortField: "information",
    sortOrder: "asc",
  });

  // Orval hooks
  const { options: pageConfigOptions } = usePageConfigOptions();
  const presetPageConfigId = searchParams.get("pageConfigId")?.trim() ?? "";
  const { data: tagsResponse } = useGetApiV10Tag({
    page: 1,
    pageSize: 10,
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
  const { mutateAsync: fetchTagsByIds } = usePostApiV10TagIds();
  const { mutateAsync: createPost, isPending: isCreatingPost } = usePostApiV10Post();
  const { mutateAsync: updatePost, isPending: isUpdatingPost } = usePutApiV10PostId();
  const { mutateAsync: submitForReview, isPending: isSubmittingForReview } = usePostApiV10PostIdSubmit();
  const { mutateAsync: deletePostTag } = useDeleteApiV10PostTagPostId();
  const { mutateAsync: bulkAddPostTags } = usePostApiV10PostTagPostIdBulk();

  const addressOptions = useMemo(() => {
    const rows = eventAddressesQuery.data?.responseData?.rows ?? [];
    const values = Array.from(
      new Set(
        rows
          .map((row) => String((row as Record<string, unknown>)?.information ?? "").trim())
          .filter(Boolean),
      ),
    );
    const currentLocation = form?.location?.trim();
    if (currentLocation && !values.includes(currentLocation)) {
      values.unshift(currentLocation);
    }
    return values;
  }, [eventAddressesQuery.data, form?.location]);

  const matchingAddressOptions = useMemo(() => {
    const keyword = form?.location?.trim().toLowerCase() ?? "";
    if (!keyword) return addressOptions;
    return addressOptions.filter((option) => option.toLowerCase().includes(keyword));
  }, [addressOptions, form?.location]);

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
        created_at: now,
        updated_at: now,
      });
      setUseEventDates(false);
      setEnabledEventDateFields({ ...EMPTY_EVENT_DATE_FIELD_FLAGS });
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
    setUseEventDates((nextForm.event_dates ?? []).length > 0);
    setEnabledEventDateFields(getEventDateFieldFlags(nextForm));
    setIsLoadingInitialData(false);
  }, [isCreate, newsId, postDetailQuery.data, postDetailQuery.isLoading, postTagNames, presetPageConfigId]);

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
      saveDraft({ form, useEventDates, eventDateFields: enabledEventDateFields });
    }, 800);
    return () => clearTimeout(timer);
  }, [form, useEventDates, enabledEventDateFields, isCreate, showDraftDialog, saveDraft]);

  const handleRestoreDraft = useCallback(() => {
    if (!pendingDraft?.form) return;
    // Deep clone để tránh tham chiếu chung giữa store và state
    const restored = JSON.parse(JSON.stringify(pendingDraft.form)) as AdminNewsFormValues;
    restored.page_config_ids = Array.isArray(restored.page_config_ids) ? restored.page_config_ids : [];
    setForm(restored);
    setUseEventDates(pendingDraft.useEventDates ?? false);
    setEnabledEventDateFields({
      ...getEventDateFieldFlags(restored),
      ...pendingDraft.eventDateFields,
    });
    setShowDraftDialog(false);
    setPendingDraft(null);
    toast.success("Đã khôi phục bản nháp");
  }, [pendingDraft]);

  const handleDiscardDraft = useCallback(() => {
    clearDraft();
    setShowDraftDialog(false);
    setPendingDraft(null);
  }, [clearDraft]);

  const availableSearchTags = useMemo(() => {
    if (form?.type !== "tintuc") return [];
    return allTags.map((item) => item.name);
  }, [allTags, form?.type]);

  const selectedTagIds = useMemo(() => {
    if (form?.type !== "tintuc") return [];

    const tagMap = new Map(
      allTags.map((item) => [item.name.trim().toLowerCase(), item.id] as const),
    );

    return form?.tagsearch_values
      .map((name) => tagMap.get(name.trim().toLowerCase()))
      .filter((value): value is string => Boolean(value)) ?? [];
  }, [allTags, form?.tagsearch_values, form?.type]);

  const visibleSearchTags = useMemo(() => {
    if (form?.type !== "tintuc") return [];

    const normalizedKeyword = tagSearch.trim().toLowerCase();
    const selectedNames = new Set(form.tagsearch_values);
    const selectedTags = availableSearchTags.filter((item) => selectedNames.has(item));
    const availableTags = availableSearchTags.filter((item) => !selectedNames.has(item));
    const matchedTags = normalizedKeyword
      ? availableTags.filter((item) => item.toLowerCase().includes(normalizedKeyword))
      : availableTags;

    return [
      ...selectedTags,
      ...matchedTags.slice(
        0,
        Math.max(SEARCH_TAG_VISIBLE_LIMIT - selectedTags.length, 0),
      ),
    ];
  }, [availableSearchTags, form?.tagsearch_values, form?.type, tagSearch]);

  const matchedSearchTagTotal = useMemo(() => {
    if (form?.type !== "tintuc") return 0;

    const normalizedKeyword = tagSearch.trim().toLowerCase();
    if (!normalizedKeyword) return availableSearchTags.length;

    return availableSearchTags.filter((item) =>
      item.toLowerCase().includes(normalizedKeyword),
    ).length;
  }, [availableSearchTags, form?.type, tagSearch]);

  const handleField = <K extends keyof AdminNewsFormValues>(
    key: K,
    value: AdminNewsFormValues[K],
  ) => {
    setForm((current) => {
      if (!current) return current;
      return { ...current, [key]: value };
    });
  };

  const handleEventDateFieldToggle = (key: EventDateFieldKey, enabled: boolean) => {
    setEnabledEventDateFields((current) => ({ ...current, [key]: enabled }));
    if (!enabled) {
      handleField(key, "");
    }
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

  const handleTypeChange = (value: string) => {
    const nextType = resolveAdminNewsType(value) ?? "tintuc";

    setForm((current) => {
      if (!current) return current;

      return {
        ...current,
        type: nextType,
        tagsearch_values: nextType === "baiviettrang" ? [] : current.tagsearch_values,
        is_featured: nextType === "tintuc" ? current.is_featured : false,
      };
    });
  };

  const handlePageConfigsChange = (values: string[]) => {
    handleField("page_config_ids", values);
  };

  const handleToggleSearchTag = (value: string, checked: boolean) => {
    setForm((current) => {
      if (!current) return current;

      return {
        ...current,
        tagsearch_values: checked
          ? [...current.tagsearch_values, value]
          : current.tagsearch_values.filter((item) => item !== value),
      };
    });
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

    if (!form.type) {
      toast.error("Vui lòng chọn thể loại bài viết");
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
        type: form.type === "baiviettrang" ? "page" : "news",
        language: form.language,
        content: form.summary || "",
        page_config_ids: form.page_config_ids,
        thumbnail_id: form.thumbnail && isUuid(form.thumbnail.id) ? form.thumbnail.id : null,
        is_featured: form.type === "tintuc" ? form.is_featured : false,
        is_hidden: form.is_hidden,
        is_active: !form.is_hidden,
        published_at: toIsoWithLocalOffset(form.published_at),
        expired_at: toIsoWithLocalOffset(form.expired_at),
        started_at: enabledEventDateFields.started_at
          ? toIsoWithLocalOffset(form.started_at)
          : null,
        ended_at: enabledEventDateFields.ended_at
          ? toIsoWithLocalOffset(form.ended_at)
          : null,
        registration_deadline: enabledEventDateFields.registration_deadline
          ? toIsoWithLocalOffset(form.registration_deadline)
          : null,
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
        {!isCreate ? (
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <span
              className="gap-1"
            >
              {getPostStatusLabel(form.status)}
            </span>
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
        <FormSection title={isCreate ? "Tạo bài viết" : "Chỉnh sửa bài viết"}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <Label className="mb-1.5 block">Ngày tạo</Label>
              <Input
                value={
                  form.created_at
                    ? dayjs(form.created_at).format("DD/MM/YYYY HH:mm")
                    : ""
                }
                readOnly
                className={readOnlyFieldClassName}
              />
            </div>

            <div>
              <Label className="mb-1.5 block">Ngày cập nhật</Label>
              <Input
                value={
                  form.updated_at
                    ? dayjs(form.updated_at).format("DD/MM/YYYY HH:mm")
                    : ""
                }
                readOnly
                className={readOnlyFieldClassName}
              />
            </div>

            <div className="md:col-span-2">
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

            <div className="md:col-span-2">
              <Label className="mb-1.5 block">
                Slug <span
                  className="text-red-600">*</span>
              </Label>
              <div className="flex items-center">
                <span className="rounded-l-xl border border-r-0 border-[#063e8e]/15 bg-[#f8fbff] px-3 py-2 font-mono text-sm text-gray-500">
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
          </div>
        </FormSection>

        <FormSection title="Thể loại, hình ảnh và hiển thị">
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
            <div className="rounded-xl border border-[#063e8e]/15 bg-[#063e8e]/[0.02] p-4">
              <div className="space-y-3">
                <div>
                  <Label className="block">Hình ảnh đại diện</Label>
                </div>

                <div className="relative overflow-hidden rounded-xl border border-[#063e8e]/15 bg-white">
                  <div className="relative aspect-[16/11]">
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
            </div>

            <div className="rounded-xl border border-[#063e8e]/15 bg-white p-4">
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <Label className="mb-1.5 block">
                      Loại bài viết <span
                        className="text-red-600">*</span>
                    </Label>
                    <Select
                      value={form.type}
                      onValueChange={handleTypeChange}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn loại bài viết" />
                      </SelectTrigger>
                      <SelectContent>
                        {ADMIN_NEWS_TYPE_OPTIONS.map((option) => (
                          <SelectItem
                            key={option.value}
                            value={option.value}
                          >
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
                </div>

                <div className="rounded-xl bg-[#063e8e]/[0.04] px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        Trạng thái hiển thị
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#063e8e]">
                        {form.is_hidden ? "Đang ẩn" : "Đang hiển thị"}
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
                        <p className="mt-1 text-sm text-gray-700">
                          Đánh dấu để ưu tiên hiển thị như một tin nổi bật.
                        </p>
                      </div>
                      <Switch
                        checked={form.is_featured}
                        onCheckedChange={(checked) => handleField("is_featured", checked)}
                      />
                    </div>
                  </div>
                ) : null}

              </div>
            </div>

            <div className="rounded-xl border border-[#063e8e]/15 bg-[#063e8e]/[0.02] p-4 xl:col-span-2">
              <PageConfigMultiPicker
                values={form.page_config_ids}
                onChange={handlePageConfigsChange}
                options={pageConfigOptions}
              />
            </div>

            {form.type === "tintuc" ? (
              <div className="rounded-xl border border-[#063e8e]/15 bg-[#063e8e]/[0.02] p-4 xl:col-span-2">
                <div className="mb-3 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                  <div className="min-w-0 flex-1">
                    <Label className="mb-1.5 block">Tag tìm kiếm</Label>
                    <Input
                      value={tagSearch}
                      onChange={(event) => setTagSearch(event.target.value)}
                      placeholder="Tìm tag theo tên"
                    />
                  </div>
                  <div className="rounded-xl border border-[#063e8e]/10 bg-white px-3 py-2 text-sm text-gray-700">
                    Đã chọn {form.tagsearch_values.length} tag
                  </div>
                </div>
                {availableSearchTags.length > 0 ? (
                  <>
                    {visibleSearchTags.length > 0 ? (
                      <div className="max-h-64 overflow-y-auto rounded-xl border border-[#063e8e]/10 bg-white p-2">
                        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                          {visibleSearchTags.map((item) => (
                            <label
                              key={item}
                              className="flex items-center gap-3 rounded-xl border border-[#063e8e]/10 bg-white px-3 py-2"
                            >
                              <Checkbox
                                checked={form.tagsearch_values.includes(item)}
                                onCheckedChange={(checked) =>
                                  handleToggleSearchTag(item, checked === true)
                                }
                              />
                              <span className="min-w-0 truncate text-sm text-gray-700">
                                {item}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="rounded-xl border border-dashed border-[#063e8e]/15 bg-white px-3 py-2 text-sm text-gray-700">
                        Không tìm thấy tag phù hợp.
                      </p>
                    )}
                    {matchedSearchTagTotal > visibleSearchTags.length ? (
                      <p className="mt-2 text-sm text-gray-700">
                        Đang hiển thị {visibleSearchTags.length} trong{" "}
                        {matchedSearchTagTotal} tag phù hợp. Nhập thêm từ khóa để lọc nhanh hơn.
                      </p>
                    ) : null}
                  </>
                ) : (
                  <p className="rounded-xl border border-dashed border-[#063e8e]/15 bg-white px-3 py-2 text-sm text-gray-700">
                    Chưa có tag tìm kiếm nào. Vui lòng tạo tag trong mục quản lý tag trước khi gán cho bài viết.
                  </p>
                )}
              </div>
            ) : null}
          </div>
        </FormSection>

        <FormSection
          title="Thông tin sự kiện (tùy chọn)"
          description="Nhóm các trường dành cho bài viết có tính chất sự kiện hoặc chương trình."
        >
          <div className="rounded-xl border border-[#063e8e]/15 p-4 space-y-4">
            <div className="flex items-center gap-3 rounded-xl border border-[#063e8e]/10 bg-[#063e8e]/5 p-3">
              <Checkbox
                id="use-event-dates"
                checked={useEventDates}
                onCheckedChange={(checked) => {
                  setUseEventDates(checked === true);
                  if (!checked) {
                    handleField("event_dates", []);
                  }
                }}

              />
              <div className="flex-1">
                <Label htmlFor="use-event-dates" className="cursor-pointer">
                  Hiển thị các ngày cụ thể trên lịch
                </Label>
                <p className="text-xs text-gray-500">
                  Thay vì hiển thị tất cả ngày từ bắt đầu đến kết thúc, chỉ hiển thị những ngày bạn chọn bên dưới
                </p>
              </div>
            </div>

            {useEventDates && (
              <div className="space-y-2">
                <Label className="block">
                  Các ngày cụ thể ({(form.event_dates ?? []).length} ngày)
                </Label>
                <div className="flex flex-wrap gap-2">
                  {(form.event_dates ?? []).map((date, index) => (
                    <div
                      key={date}
                      className="flex items-center gap-1 rounded-full bg-[#063e8e]/10 px-3 py-1.5 text-sm text-[#063e8e]"
                    >
                      <CalendarIcon className="h-3.5 w-3.5" />
                      <span>{dayjs(date).format("DD/MM/YYYY")}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const newDates = (form.event_dates ?? []).filter((_, i) => i !== index);
                          handleField("event_dates", newDates);
                        }}
                        className="ml-1 rounded-full p-0.5 hover:bg-[#063e8e]/20"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
                <EventDatesDatePicker
                  value={form.event_dates ?? []}
                  onChange={(dates) => handleField("event_dates", dates)}
                />
              </div>
            )}

            <p className="text-xs text-gray-500">
              Bật các mốc thời gian cần dùng. Trường bỏ chọn sẽ không được lưu.
            </p>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              <OptionalEventDateField
                id="event-started-at-enabled"
                label="Ngày bắt đầu"
                enabled={enabledEventDateFields.started_at}
                value={form.started_at}
                onChange={(value) => handleField("started_at", value)}
                onEnabledChange={(enabled) =>
                  handleEventDateFieldToggle("started_at", enabled)
                }
              />

              <OptionalEventDateField
                id="event-ended-at-enabled"
                label="Ngày kết thúc"
                enabled={enabledEventDateFields.ended_at}
                value={form.ended_at}
                onChange={(value) => handleField("ended_at", value)}
                onEnabledChange={(enabled) =>
                  handleEventDateFieldToggle("ended_at", enabled)
                }
              />

              <OptionalEventDateField
                id="event-registration-deadline-enabled"
                label="Hạn đăng ký"
                enabled={enabledEventDateFields.registration_deadline}
                value={form.registration_deadline}
                onChange={(value) => handleField("registration_deadline", value)}
                onEnabledChange={(enabled) =>
                  handleEventDateFieldToggle("registration_deadline", enabled)
                }
              />

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <Label className="block">Địa điểm</Label>
                  <PermissionGate module="EVENT_ADDRESSES" action="CREATE">
                    <button
                      type="button"
                      onClick={() => setIsAddressManagerOpen(true)}
                      className="flex items-center gap-1 text-xs font-medium text-[#063e8e] hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tạo địa điểm mới
                    </button>
                  </PermissionGate>
                </div>
                <Popover
                  open={isAddressSuggestOpen}
                  onOpenChange={setIsAddressSuggestOpen}
                >
                  <PopoverAnchor asChild>
                    <div className="relative">
                      <Input
                        value={form.location}
                        onChange={(event) => {
                          handleField("location", event.target.value);
                          setIsAddressSuggestOpen(true);
                        }}
                        onFocus={() => setIsAddressSuggestOpen(true)}
                        placeholder="Nhập hoặc chọn địa điểm"
                        autoComplete="off"
                      />
                      <ChevronsUpDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    </div>
                  </PopoverAnchor>
                  <PopoverContent
                    align="start"
                    onOpenAutoFocus={(event) => event.preventDefault()}
                    className="w-[var(--radix-popover-trigger-width)] min-w-[var(--radix-popover-trigger-width)] p-0"
                  >
                    <Command>
                      <CommandList className="max-h-60">
                        {matchingAddressOptions.length === 0 ? (
                          <div className="px-3 py-2 text-sm text-gray-500">
                            Không có gợi ý — địa điểm sẽ dùng như đã nhập
                          </div>
                        ) : (
                          matchingAddressOptions.map((option) => (
                            <CommandItem
                              key={option}
                              value={option}
                              onSelect={() => {
                                handleField("location", option);
                                setIsAddressSuggestOpen(false);
                              }}
                              className="gap-2 px-3 py-2 text-gray-700 data-[selected=true]:bg-[#063e8e]/10 data-[selected=true]:text-[#063e8e]"
                            >
                              <Check
                                className={`h-4 w-4 shrink-0 text-[#063e8e] ${form.location === option ? "opacity-100" : "opacity-0"
                                  }`}
                              />
                              <span className="truncate">{option}</span>
                            </CommandItem>
                          ))
                        )}
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                <EventAddressManagerDialog
                  open={isAddressManagerOpen}
                  onOpenChange={setIsAddressManagerOpen}
                />
              </div>

              <div>
                <Label className="mb-1.5 block">Phí tham dự</Label>
                <Input
                  value={form.participation_fee}
                  onChange={(event) =>
                    handleField("participation_fee", event.target.value)
                  }
                  placeholder="Ví dụ: Miễn phí hoặc 500.000 VNĐ"
                />
              </div>
            </div>
          </div>
        </FormSection>

        <FormSection title="Tóm tắt">
          <AdminRichTextEditor
            value={form.summary}
            onChange={(value) => handleField("summary", value)}
            placeholder="Nhập tóm tắt bài viết"
            minHeight={180}
          />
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
                : "Cập nhật bài viết"}
          </Button>
        </div>
      </form>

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
