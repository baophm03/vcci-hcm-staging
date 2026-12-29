"use client";

import * as React from "react";
import { mapPost } from "@/app/[locale]/(main)/[...path]/templates/helpers";
import type { PageConfig } from "@/api/vcci-news/models/pageConfig";
import type { AdminNewsFormValues } from "@/api/vcci-news/types/post";
import { PostDetailContent } from "@/components/shared/post-detail";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { localizedName } from "@/lib/i18n/localize";
import { toIsoWithLocalOffset } from "@/lib/utils/datetime";

/** Xem thử bài từ dữ liệu đang nhập (chưa lưu), dùng đúng component và cách map của trang chi tiết public */
export function PostPreviewDialog({
  open,
  form,
  pageConfigs,
  onOpenChange,
}: {
  open: boolean;
  form: AdminNewsFormValues;
  pageConfigs: PageConfig[];
  onOpenChange: (open: boolean) => void;
}) {
  const post = React.useMemo(() => {
    if (!open) return null;
    return mapPost({
      id: "preview",
      title: form.title.trim() || "(Chưa nhập tiêu đề)",
      slug: form.slug,
      // Khi lưu, form cũng ghi tóm tắt vào content
      content: form.summary,
      summary: form.summary,
      type: "news",
      published_at: toIsoWithLocalOffset(form.published_at) ?? new Date().toISOString(),
      started_at: toIsoWithLocalOffset(form.started_at),
      ended_at: toIsoWithLocalOffset(form.ended_at),
      registration_deadline: toIsoWithLocalOffset(form.registration_deadline),
      location: form.location.trim() || null,
      participation_fee: form.participation_fee.trim() || null,
      // Giữ thứ tự đã chọn: trang đầu tiên là trang chính
      page_configs: form.page_config_ids.flatMap(
        (id) => pageConfigs.find((pageConfig) => pageConfig.id === id) ?? [],
      ),
      content_structure: {
        post_content: form.post_content.map((section, index) => ({ ...section, position: index + 1 })),
      },
    });
  }, [form, open, pageConfigs]);

  const primaryCategory =
    localizedName(post?.page_configs[0], form.language) || (form.language === "en" ? "News" : "Tin tức");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-5xl overflow-y-auto p-0">
        <DialogHeader className="border-b border-[#063e8e]/10 px-6 py-4 pr-10 text-left">
          <DialogTitle>Xem trước bài viết</DialogTitle>
          <DialogDescription>
            Hiển thị theo nội dung đang nhập, kể cả phần chưa lưu.
          </DialogDescription>
        </DialogHeader>

        {post ? (
          <div
            className="min-w-0 bg-white px-5 py-5 sm:px-8 sm:py-6 lg:px-10"
            // Bấm link trong bài sẽ rời form và mất nội dung đang nhập
            onClickCapture={(event) => {
              if ((event.target as HTMLElement).closest("a")) event.preventDefault();
            }}
          >
            <PostDetailContent post={post} primaryCategory={primaryCategory} />
          </div>
        ) : null}

        <DialogFooter className="border-t border-[#063e8e]/10 px-6 py-4">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Đóng
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
