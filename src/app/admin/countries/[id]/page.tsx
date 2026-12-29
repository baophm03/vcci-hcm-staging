"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useGetApiV10CountryId } from "@/api/vcci-news/endpoints/country";
import { NoPermissionMessage } from "@/components/shared/permission-gate";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePermission } from "@/hooks/usePermission";
import { CountryForm } from "./_components/country-form";
import { CountryPartners } from "./_components/country-partners";
import { CountryPosts } from "./_components/country-posts";

export default function AdminCountryDetailPage() {
  const countryId = String(useParams().id ?? "");
  const isCreate = countryId === "new";
  const canOpen = usePermission("COUNTRIES", isCreate ? "CREATE" : "READ");

  // refetchOnWindowFocus: false để không ghi đè nội dung đang sửa
  const { data, isLoading } = useGetApiV10CountryId(countryId, {
    query: { enabled: canOpen && !isCreate, refetchOnWindowFocus: false },
  });
  const country = data?.responseData;

  if (!canOpen) {
    return <NoPermissionMessage />;
  }

  if (isCreate) {
    return <CountryForm country={null} />;
  }

  if (isLoading) {
    return (
      <div className="space-y-5" role="status" aria-label="Đang tải hồ sơ quốc gia">
        <Skeleton className="h-10 w-72 rounded-lg" />
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  if (!country) {
    return (
      <div className="rounded-2xl border border-[#063e8e]/15 bg-white px-6 py-12 text-center">
        <p className="text-lg font-semibold text-[#163b73]">Không tìm thấy hồ sơ quốc gia</p>
        <Button asChild className="mt-5">
          <Link href="/admin/countries">Quay lại danh sách</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <CountryForm key={country.id} country={country} />
      <CountryPosts countryId={country.id} />
      <CountryPartners countryId={country.id} />
    </div>
  );
}
