"use client";

import Link from "next/link";
import { useGetApiV10Partner } from "@/api/vcci-news/endpoints/partner";
import { FormSection } from "@/components/admin/form-section";
import { Button } from "@/components/ui/button";

export function CountryPartners({ countryId }: { countryId: string }) {
  const { data, isLoading } = useGetApiV10Partner({ country_id: countryId, page: 1, pageSize: 100 });
  const partners = data?.responseData.rows ?? [];

  return (
    <FormSection title="Đối tác" description="Gắn quốc gia cho đối tác trong màn Quản lý đối tác.">
      {partners.length > 0 ? (
        <ul className="divide-y divide-[#063e8e]/10 rounded-xl border border-[#063e8e]/15">
          {partners.map((partner) => (
            <li key={partner.id} className="flex flex-wrap justify-between gap-2 px-4 py-3 text-sm text-gray-700">
              <span className="font-medium">{partner.name}</span>
              {partner.website ? <span className="text-gray-500">{partner.website}</span> : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-500">
          {isLoading ? "Đang tải đối tác..." : "Chưa có đối tác đang hiển thị nào gắn quốc gia này."}
        </p>
      )}
      <Button asChild variant="outline" className="mt-4">
        <Link href="/admin/partners">Mở Quản lý đối tác</Link>
      </Button>
    </FormSection>
  );
}
