"use client";

import { Suspense, useState, type ReactNode } from "react";

/** Giữ nội dung của lần render đầu, bỏ qua bản mới server gửi xuống khi chỉ đổi query */
function KeepFirst({ children }: { children: ReactNode }) {
  const [initial] = useState(children);
  return initial;
}

type PersistentSuspenseProps = {
  /** Đổi giá trị này thì khối mới tải lại (hiện fallback) */
  resetKey?: string;
  fallback: ReactNode;
  children: ReactNode;
};

/**
 * Suspense cho khối KHÔNG phụ thuộc phân trang / bộ lọc (quảng cáo sidebar...).
 * Với <Suspense> thường, khối này cũng fetch lại khi đổi query và React giữ cả trang cũ để chờ nó,
 * làm skeleton của danh sách không hiện. Nội dung bên trong không được phụ thuộc giá trị nằm ngoài `resetKey`.
 */
export function PersistentSuspense({ resetKey, fallback, children }: PersistentSuspenseProps) {
  return (
    <Suspense key={resetKey} fallback={fallback}>
      <KeepFirst>{children}</KeepFirst>
    </Suspense>
  );
}
