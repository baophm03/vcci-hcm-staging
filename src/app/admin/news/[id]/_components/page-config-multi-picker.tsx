"use client";

import * as React from "react";
import { toast } from "sonner";
import type { PageConfig } from "@/api/vcci-news/models/pageConfig";
import { MultiSelectField } from "@/components/admin/multi-select-field";

/** Một bài chỉ thuộc 1 trong các trang này: chọn trang này thì bỏ trang kia (backend cũng kiểm tra) */
const EXCLUSIVE_PATHS = ["/su-kien", "/dao-tao"];

export function PageConfigMultiPicker({
  values,
  options,
  isLoading,
  onChange,
}: {
  values: string[];
  options: PageConfig[];
  isLoading?: boolean;
  onChange: (values: string[]) => void;
}) {
  const selectOptions = React.useMemo(
    () => options.map((option) => ({ value: option.id, label: option.name, hint: option.path })),
    [options],
  );

  const handleToggle = (id: string, checked: boolean) => {
    if (!checked) return onChange(values.filter((item) => item !== id));

    const findOption = (optionId: string) => options.find((option) => option.id === optionId);
    const isExclusive = (optionId: string) => EXCLUSIVE_PATHS.includes(findOption(optionId)?.path ?? "");
    const removed = isExclusive(id) ? values.filter(isExclusive) : [];
    if (removed.length > 0) {
      const removedNames = removed.map((item) => `"${findOption(item)?.name}"`).join(", ");
      toast.info(`Đã bỏ trang ${removedNames}: mỗi bài chỉ thuộc Sự kiện hoặc Đào tạo`);
    }
    onChange([...values.filter((item) => !removed.includes(item)), id]);
  };

  return (
    <MultiSelectField
      label="Trang hiển thị"
      required
      isLoading={isLoading}
      values={values}
      options={selectOptions}
      onChange={onChange}
      onToggle={handleToggle}
      primaryLabel="trang chính"
      helpText="★ là trang chính, dùng cho breadcrumb và nhãn bài viết. Bấm vào trang khác để đổi."
      addLabel="Thêm trang"
      searchPlaceholder="Tìm theo tên hoặc đường dẫn trang"
      emptyText="Chưa có trang nào."
    />
  );
}
