/** Thông tin các cơ sở: dùng ở footer và trang Liên hệ */
type FooterBranchLink = {
  label: string;
  url: string;
};

export type FooterBranch = {
  branch_name: string;
  address: string;
  telephone?: string;
  fax?: string;
  email?: string;
  zalo?: FooterBranchLink;
  facebook?: FooterBranchLink;
  qr_image?: string;
};

export const footerBranches: FooterBranch[] = [
  {
    branch_name:
      "LIÊN ĐOÀN THƯƠNG MẠI & CÔNG NGHIỆP VIỆT NAM - CHI NHÁNH KHU VỰC THÀNH PHỐ HỒ CHÍ MINH",
    address: "Số 171 Võ Thị Sáu, Phường Xuân Hoà, TP. Hồ Chí Minh",
    telephone: "+84 28 3932 6598",
    fax: "+84 28 3932 5472",
    email: "info@vcci-hcm.org.vn",
    qr_image: "/qr-footer/ggmaptsc.png",
  },
  {
    branch_name: "Cơ sở 2",
    address: "Số 155 Nguyễn Thái Học, Phường Tam Thắng, TP. Hồ Chí Minh",
    telephone: "+84 254 3852 710",
    email: "vccihcm.cs2@gmail.com",
    zalo: {
      label: "VCCI-HCM CS2",
      url: "https://zalo.me/vccivungtau",
    },
    facebook: {
      label: "Liên đoàn Thương mại và Công nghiệp Việt Nam, Chi nhánh KV TP.HCM, Cơ sở 2",
      url: "https://www.facebook.com/vccivt",
    },
    qr_image: "/qr-footer/ggmapcs2.jpg",
  },
];
