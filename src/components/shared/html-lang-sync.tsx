"use client";

import { useEffect } from "react";

/** Root layout render cố định lang="vi"; đồng bộ lại thuộc tính lang theo locale hiện tại. */
export function HtmlLangSync({ locale }: { locale: string }) {
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return null;
}
