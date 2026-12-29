"use client";

import { useState } from "react";
import { NoPermissionMessage } from "@/components/shared/permission-gate";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePermission } from "@/hooks/usePermission";
import { CountriesTab } from "./_components/countries-tab";
import { SectorsTab } from "./_components/sectors-tab";

export default function AdminCountriesPage() {
  const canRead = usePermission("COUNTRIES", "READ");
  const [activeTab, setActiveTab] = useState("countries");

  if (!canRead) {
    return <NoPermissionMessage />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-[#163b73]">Hồ sơ thị trường</h1>
        <p className="mt-1 text-sm text-gray-500">
          Quản lý hồ sơ quốc gia và danh sách lĩnh vực. Bài viết và đối tác gắn quốc gia sẽ tự hiện trong hồ sơ.
        </p>
      </div>

      <Tabs className="space-y-5" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="countries">Quốc gia</TabsTrigger>
          <TabsTrigger value="sectors">Lĩnh vực</TabsTrigger>
        </TabsList>
        {activeTab === "countries" ? <CountriesTab /> : <SectorsTab />}
      </Tabs>
    </div>
  );
}
