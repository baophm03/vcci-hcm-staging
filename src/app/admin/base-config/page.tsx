"use client";

import { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BrandingTab } from "./_components/BrandingTab";
import { BannerTab } from "./_components/BannerTab";
import { SocialTab } from "./_components/SocialTab";

export default function AdminBaseConfigPage() {
  const [activeTab, setActiveTab] = useState("branding");

  return (
    <div className="space-y-6">
      <Tabs className="space-y-5" value={activeTab} onValueChange={setActiveTab}>
        <div className="overflow-x-auto pb-1">
          <TabsList className="min-w-max">
            <TabsTrigger value="branding">
              Nhận diện thương hiệu
            </TabsTrigger>
            <TabsTrigger value="banner">
              Banner trang chủ
            </TabsTrigger>
            <TabsTrigger value="social">
              Mạng xã hội
            </TabsTrigger>
          </TabsList>
        </div>
        <div className="space-y-5">
          {activeTab === "branding" && <BrandingTab />}
          {activeTab === "banner" && <BannerTab />}
          {activeTab === "social" && <SocialTab />}
        </div>
      </Tabs>
    </div>
  );
}
