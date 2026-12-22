"use client";

import dayjs from "dayjs";
import type { DynamicPostItem } from "@/api/vcci-news/types/post";
import PostContent from "@/components/shared/post-content";
import { PostTextSection } from "@/components/shared/post-content/components/text-section";
import EventInfoCard from "./components/event-info-card";
import { renderPostSummary } from "./components/post-summary-content";

type PostDetailContentProps = {
  post: DynamicPostItem;
  primaryCategory?: string | null;
};

/**
 * Nội dung hiển thị trang chi tiết bài viết — dùng chung cho trang client
 * và dialog xem trước khi duyệt bài ở admin để UI luôn đồng nhất.
 */
export function PostDetailContent({ post, primaryCategory }: PostDetailContentProps) {
  const publishedDate = dayjs(post.published_at ?? post.created_at).format("DD/MM/YYYY");

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3 text-xs">
        {primaryCategory ? (
          <span className="rounded-full bg-[#eaf0ff] px-2.5 py-1 font-semibold text-[#1f4fa3]">
            {primaryCategory}
          </span>
        ) : null}
        <span className="text-[#9aa3ad]">{publishedDate}</span>
      </div>

      <h1 className="max-w-4xl text-3xl font-bold leading-tight text-[#111827] md:text-[38px] md:leading-[1.15]">
        {post.title}
      </h1>
      <div className="mt-3 h-[3px] w-16 rounded-full bg-[#f5a400]" />

      {post.summary ? (
        <div className="mt-5 max-w-4xl">
          <PostTextSection>{renderPostSummary(post.summary)}</PostTextSection>
        </div>
      ) : null}

      <EventInfoCard post={post} />

      <div className="mt-7 rounded-3xl bg-white px-4 py-5 shadow-[0_18px_42px_rgba(17,24,39,0.06)] sm:px-8 sm:py-6 lg:px-10">
        <PostContent post={post} />
      </div>
    </>
  );
}
