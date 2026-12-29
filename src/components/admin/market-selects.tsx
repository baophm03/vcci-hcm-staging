"use client";

import { useGetApiV10MarketRegion } from "@/api/vcci-news/endpoints/country";
import { useGetApiV10Sector } from "@/api/vcci-news/endpoints/sector";
import { MultiSelectField, type MultiSelectOption } from "@/components/admin/multi-select-field";

interface MarketSelectProps {
  values: string[];
  onChange: (ids: string[]) => void;
  /** Mục đang gắn, để vẫn hiện tên khi mục đã bị tắt nên không còn trong danh sách */
  selected?: { id: string; name: string }[];
  helpText?: string;
}

const withSelected = (options: MultiSelectOption[], selected: MarketSelectProps["selected"] = []) => {
  const known = new Set(options.map((option) => option.value));
  return [
    ...options,
    ...selected
      .filter((item) => !known.has(item.id))
      .map((item) => ({ value: item.id, label: item.name, hint: "Đang tắt" })),
  ];
};

export function CountryMultiSelect({ selected, ...props }: MarketSelectProps) {
  const { data, isLoading } = useGetApiV10MarketRegion();
  const options = (data?.responseData ?? []).flatMap((region) =>
    region.countries.map((country) => ({ value: country.id, label: country.name, hint: region.name })),
  );

  return (
    <MultiSelectField
      {...props}
      label="Quốc gia"
      isLoading={isLoading}
      options={withSelected(options, selected)}
      addLabel="Thêm quốc gia"
      searchPlaceholder="Tìm quốc gia hoặc khu vực"
      emptyText="Chưa có quốc gia nào. Hãy tạo trong mục Hồ sơ thị trường trước."
    />
  );
}

export function SectorMultiSelect({ selected, ...props }: MarketSelectProps) {
  const { data, isLoading } = useGetApiV10Sector();
  const options = (data?.responseData ?? []).map((sector) => ({ value: sector.id, label: sector.name }));

  return (
    <MultiSelectField
      {...props}
      label="Lĩnh vực"
      isLoading={isLoading}
      options={withSelected(options, selected)}
      addLabel="Thêm lĩnh vực"
      searchPlaceholder="Tìm lĩnh vực"
      emptyText="Chưa có lĩnh vực nào. Hãy tạo trong mục Hồ sơ thị trường, tab Lĩnh vực."
    />
  );
}
