"use client";

import { useLayoutEffect, useState, useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Đặt trong `loading.tsx`: Next chỉ cuộn lên đầu khi page thật mount, nên lúc skeleton hiện ra
 * trình duyệt giữ scroll cũ và bị kẹt ở đáy (skeleton thấp hơn trang cũ). Cuộn ngay khi skeleton mount.
 * Bỏ qua lần hydrate (F5 / mở trực tiếp) để không phá scroll mà trình duyệt khôi phục.
 */
export function ScrollToTopOnNavigate() {
  const isClientRender = useSyncExternalStore(subscribe, () => true, () => false);
  const [mountedByNavigation] = useState(isClientRender);

  useLayoutEffect(() => {
    if (mountedByNavigation) window.scrollTo({ top: 0, behavior: "instant" });
  }, [mountedByNavigation]);

  return null;
}
