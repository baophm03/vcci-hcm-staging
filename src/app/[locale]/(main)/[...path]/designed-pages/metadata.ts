export type DesignedPageMetadata = {
  title: string;
  description: string;
  /** Trang chưa công bố: vẫn mở được bằng đường dẫn nhưng noindex và không có trong sitemap. Bỏ cờ khi công bố. */
  unlisted?: boolean;
};

export const DESIGNED_PAGE_METADATA = {
  "/an-pham": {
    title: "Ấn phẩm",
    description:
      "Tổng hợp các ấn phẩm, báo cáo và ấn phẩm định kỳ do VCCI-HCM phát hành, cập nhật thông tin doanh nghiệp và thị trường.",
  },
  "/bao-cao": {
    title: "Báo cáo",
    description:
      "Các báo cáo do VCCI-HCM thực hiện và phát hành dành cho doanh nghiệp.",
  },
  "/policy-brief": {
    title: "Policy brief",
    description:
      "Các bản tóm tắt chính sách (policy brief) của VCCI-HCM.",
  },
  "/hoi-vien-moi": {
    title: "Hội viên mới",
    description:
      "Các doanh nghiệp mới gia nhập cộng đồng hội viên VCCI-HCM.",
  },
  "/hoi-vien-tieu-bieu": {
    title: "Hội viên tiêu biểu",
    description:
      "Các doanh nghiệp hội viên tiêu biểu của VCCI-HCM.",
  },
  "/video": {
    title: "Video",
    description:
      "Video hoạt động, sự kiện và chương trình đào tạo của VCCI-HCM.",
  },
  "/su-kien-da-ket-thuc": {
    title: "Sự kiện đã diễn ra",
    description:
      "Tổng hợp tất cả các sự kiện, hội thảo, hoạt động giao thương và chương trình đào tạo đã kết thúc của VCCI-HCM.",
  },
  "/lien-he": {
    title: "Liên hệ",
    description:
      "Địa chỉ, điện thoại, email của VCCI-HCM và các cơ sở.",
  },
  "/thu-vien-tai-lieu": {
    title: "Thư viện tài liệu",
    description:
      "Thư viện tài liệu VCCI-HCM: tài liệu nghiên cứu, báo cáo thị trường, văn bản pháp lý và ấn phẩm hỗ trợ doanh nghiệp.",
  },
  "/ve-vcci-hcm": {
    title: "Về VCCI-HCM",
    description:
      "Giới thiệu về Liên đoàn Thương mại và Công nghiệp Việt Nam - Chi nhánh khu vực TP.HCM: tầm nhìn, sứ mệnh, giá trị cốt lõi và lĩnh vực hoạt động.",
  },
  "/dich-vu-cung-cap": {
    title: "Dịch vụ cung cấp",
    description:
      "Các dịch vụ VCCI-HCM cung cấp cho hội viên và doanh nghiệp: sự kiện, đào tạo, xúc tiến thương mại, cho thuê văn phòng và hỗ trợ pháp lý.",
  },
  "/dang-ky-hoi-vien": {
    title: "Đăng ký hội viên",
    description:
      "Hướng dẫn hồ sơ, điều kiện và phí đăng ký trở thành hội viên chính thức của VCCI, cùng các biểu mẫu đính kèm.",
  },
  "/ho-so-thi-truong": {
    title: "Hồ sơ thị trường",
    description:
      "Hồ sơ thị trường các khu vực Đông Nam Á, Đông Bắc Á, Âu - Mỹ, Trung Đông - Châu Phi hỗ trợ doanh nghiệp tiếp cận cơ hội xuất khẩu và đối tác.",
    unlisted: true,
  },
  "/co-hoi-giao-thuong": {
    title: "Cơ hội giao thương",
    description:
      "Cơ hội kinh doanh, giao thương và đoàn xúc tiến còn hiệu lực do VCCI-HCM tổng hợp, lọc theo khu vực, quốc gia và lĩnh vực.",
    unlisted: true,
  },
  "/ho-tro-doanh-nghiep": {
    title: "Hỗ trợ doanh nghiệp",
    description:
      "Dịch vụ hỗ trợ xúc tiến thương mại của VCCI-HCM dành cho doanh nghiệp: tìm hiểu thị trường, kết nối đối tác và tham gia đoàn giao thương.",
    unlisted: true,
  },
  "/loi-ich-hoi-vien-vcci": {
    title: "Lợi ích hội viên VCCI",
    description:
      "Các lợi ích khi trở thành hội viên VCCI-HCM: tiếng nói đại diện, nhận diện thương hiệu, hỗ trợ pháp lý và ưu đãi dịch vụ.",
  },
  "/phap-che": {
    title: "Pháp chế",
    description:
      "Dịch vụ pháp chế của VCCI-HCM: góp ý xây dựng pháp luật, tư vấn chuyên sâu, dịch vụ thương mại và đào tạo nghiệp vụ pháp lý.",
  },
  "/giay-chung-nhan-gcn-va-chung-tu-thuong-mai-cttm": {
    title: "Giấy chứng nhận GCN và chứng từ thương mại CTTM",
    description:
      "Giới thiệu về Giấy chứng nhận của VCCI và xác nhận Chứng từ thương mại (CTTM): định nghĩa, đơn vị cấp và phạm vi áp dụng.",
  },
  "/quy-trinh-tiep-nhan-ho-so-cap-gcn-va-xac-nhan-cttm": {
    title: "Quy trình tiếp nhận hồ sơ cấp GCN và xác nhận CTTM",
    description:
      "Quy trình 5 bước tiếp nhận hồ sơ cấp Giấy chứng nhận (GCN) và xác nhận Chứng từ thương mại (CTTM) trên hệ thống COVCCI.",
  },
  "/bieu-mau-gcn-va-noi-dung-khai-bao-gcn-cttm": {
    title: "Biểu mẫu GCN và nội dung khai báo GCN, CTTM",
    description:
      "Biểu mẫu và hướng dẫn nội dung khai báo Giấy chứng nhận (GCN), Chứng từ thương mại (CTTM) do VCCI cấp.",
  },
  "/phi-cap-gcn-va-xac-nhan-cttm": {
    title: "Phí cấp GCN và xác nhận CTTM",
    description:
      "Bảng giá dịch vụ cấp Giấy chứng nhận (GCN) và xác nhận Chứng từ thương mại (CTTM) của VCCI.",
  },
  "/diem-cap-va-thoi-gian-cap-gcn-va-xac-nhan-cttm": {
    title: "Điểm cấp và thời gian cấp GCN và xác nhận CTTM",
    description:
      "Địa chỉ, điện thoại và thời gian làm việc của các điểm cấp Giấy chứng nhận (GCN) và xác nhận Chứng từ thương mại (CTTM).",
  },
  "/thong-tin-lien-he": {
    title: "Thông tin liên hệ",
    description:
      "Thông tin liên hệ Phòng Pháp chế và xác nhận Chứng từ thương mại - VCCI-HCM: địa chỉ, điện thoại và email.",
  },
  "/danh-ba-hoi-vien": {
    title: "Danh bạ hội viên",
    description:
      "Danh bạ hội viên VCCI-HCM: tra cứu thông tin doanh nghiệp hội viên và kết nối đối tác kinh doanh.",
  },
  "/so-do-to-chuc": {
    title: "Sơ đồ tổ chức",
    description:
      "Sơ đồ tổ chức VCCI-HCM: cơ cấu Ban Giám đốc và các phòng chuyên môn trực thuộc của Chi nhánh khu vực TP.HCM.",
  },
} satisfies Record<string, DesignedPageMetadata>;

export type DesignedPagePath = keyof typeof DESIGNED_PAGE_METADATA;

export const isDesignedPagePath = (pagePath: string): pagePath is DesignedPagePath =>
  Object.prototype.hasOwnProperty.call(DESIGNED_PAGE_METADATA, pagePath);

/** Trang con (`/ho-so-thi-truong/ba-lan`) theo cờ của trang cha. */
export const isUnlistedPagePath = (path: string) => {
  const pagePath = `/${path.split("/")[1] ?? ""}`;
  if (!isDesignedPagePath(pagePath)) return false;
  const page: DesignedPageMetadata = DESIGNED_PAGE_METADATA[pagePath];
  return Boolean(page.unlisted);
};
