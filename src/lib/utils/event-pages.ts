type EventPageConfig = {
  kind: "event" | "training" | "recruitment";
  calendar?: boolean;
  /** Tên trang được dùng làm nhãn trên thẻ */
  category?: boolean;
  /** Hiện thêm các bài không có ngày bắt đầu lẫn kết thúc */
  undated?: boolean;
};

/** Dùng chung cho trang public và form bài viết trong admin */
export const EVENT_PAGES: Record<string, EventPageConfig> = {
  "/su-kien": { kind: "event", calendar: true },
  "/hoi-thao-doi-thoai-chinh-sach": { kind: "event", category: true },
  "/giao-thuong-doan-xuc-tien": { kind: "event", category: true },
  "/su-kien-doi-tac": { kind: "event", category: true },
  "/dao-tao": { kind: "training", calendar: true },
  "/khoa-hoc-theo-chu-de": { kind: "training", category: true },
  "/tuyen-chon-chuyen-gia": { kind: "recruitment", calendar: true, category: true, undated: true },
};

/** Các trang danh sách của "Hoạt động sắp tới" và "Lịch đào tạo": type vẫn là `news` trong CMS, chỉ khác giao diện */
export const isEventPagePath = (pagePath: string) => pagePath in EVENT_PAGES;
