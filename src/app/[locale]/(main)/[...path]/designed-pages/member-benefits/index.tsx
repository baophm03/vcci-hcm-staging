import HeaderSubMenu from "@/components/base/header-sub-menu";
import { buildHeaderSubMenu } from "@/lib/utils/header-menu";
import type { HeaderConfigRouteItem } from "@/api/vcci-news/types/route";
import { Link } from "@/i18n/navigation";
import {
  BadgeCheck,
  Bell,
  Globe2,
  MessageCircleMore,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

const REGISTRATION_LINK = "/hoi-vien/dang-ky-hoi-vien";
const CONTACT_LINK_CLASS = "wrap-break-word transition-colors hover:text-[#24469c] hover:underline";

const MEMBER_BENEFITS = [
  {
    key: "voice",
    title: "Tiếng nói",
    icon: MessageCircleMore,
    bullets: [
      "Được hỗ trợ giải quyết các vướng mắc, kiến nghị của doanh nghiệp với các cơ quan quản lý trong quá trình kinh doanh và thực thi pháp luật.",
      "Được tham dự miễn phí các hội nghị, hội thảo, đối thoại với các cơ quan ban ngành về pháp luật và chính sách hàng năm.",
      "Được tham dự hội nghị đối thoại thường niên về chính sách thuế, hải quan và thủ tục hành chính.",
    ],
  },
  {
    key: "recognition",
    title: "Độ nhận diện",
    icon: BadgeCheck,
    bullets: [
      "Hồ sơ doanh nghiệp được đăng tải miễn phí trên Danh bạ Hội viên CONNECTIONS.",
      "Thông tin doanh nghiệp được giới thiệu miễn phí trên website và các kênh truyền thông của VCCI-HCM.",
      "Cơ hội trở thành nhà tài trợ cho các sự kiện của VCCI-HCM.",
      "Được ưu đãi đặc biệt khi sử dụng các dịch vụ truyền thông, quảng bá thương hiệu của VCCI-HCM.",
    ],
  },
  {
    key: "network",
    title: "Mạng lưới liên kết",
    icon: Globe2,
    bullets: [
      "Được tham dự miễn phí các sự kiện xúc tiến thương mại và đầu tư hằng năm.",
      "Được ưu đãi khi tham gia các đoàn khảo sát thị trường nước ngoài do VCCI-HCM tổ chức.",
      "Tương tác trong mạng lưới hội viên VCCI-HCM, tiếp cận các đối tác tin cậy và khách hàng tiềm năng.",
    ],
  },
  {
    key: "growth",
    title: "Phát triển",
    icon: TrendingUp,
    bullets: [
      "Được tham gia các khóa đào tạo của VCCI-HCM với chi phí ưu đãi.",
      "Được tiếp cận các dự án hỗ trợ doanh nghiệp phát triển được tài trợ bởi các tổ chức trong nước và quốc tế.",
      "Được tư vấn bởi các chuyên gia về pháp luật, quan hệ lao động, thị trường,... với chi phí ưu đãi.",
    ],
  },
  {
    key: "trust",
    title: "Độ tin cậy",
    icon: ShieldCheck,
    bullets: [
      "Tăng uy tín và độ tin cậy cho doanh nghiệp khi trở thành hội viên VCCI-HCM.",
      "Tạo thuận lợi cho doanh nghiệp trong các hoạt động hợp tác kinh doanh - đầu tư.",
    ],
  },
  {
    key: "information",
    title: "Thông tin",
    icon: Bell,
    bullets: [
      "Được nhận miễn phí Bản tin điện tử phát hành hằng tháng và Tạp chí VCCI-HCM phát hành hằng quý.",
      "Được nhận miễn phí Danh bạ Hội viên VCCI-HCM.",
      "Được nhận các sản phẩm thông tin phục vụ cho doanh nghiệp và các nhà đầu tư.",
    ],
  },
] as const;

type MemberBenefitsProps = {
  headerItem: HeaderConfigRouteItem | null;
  headerItems: HeaderConfigRouteItem[];
};

export default function MemberBenefits({ headerItem, headerItems }: MemberBenefitsProps) {
  const headerSubMenu = headerItem ? buildHeaderSubMenu(headerItem, headerItems) : [];

  return (
    <div className="min-h-screen bg-white">
      {headerSubMenu.length ? <HeaderSubMenu items={headerSubMenu} /> : null}
      <div className="container mx-auto px-4 py-4 sm:px-6 lg:px-10 lg:pb-10">
        <h1 className="text-3xl font-bold leading-tight text-[#111827] md:text-4xl">
          Lợi ích của hội viên VCCI
        </h1>
        <div className="mt-2 h-[3px] w-16 rounded-full bg-[#f5a400]" />

        <div className="mt-7 grid gap-x-14 gap-y-7 md:grid-cols-2">
          {MEMBER_BENEFITS.map(({ key, title, icon: Icon, bullets }) => (
            <section key={key}>
              <h2 className="flex items-center gap-2.5 text-lg font-bold text-[#24469c]">
                <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-[#f5a400]" />
                {title}
              </h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-[46px] text-[15px] leading-6 text-[#475569] marker:text-[#b6c4dc]">
                {bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <section className="mt-9 rounded-[16px] bg-[#eef3fb] p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#24469c]">
              Liên hệ Phòng Hội viên Đào tạo và Truyền thông
            </h2>
            <Link
              href={REGISTRATION_LINK}
              className="inline-flex min-h-10 items-center rounded-full bg-[#24469c] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1b3675] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24469c]"
            >
              Đăng ký hội viên
            </Link>
          </div>

          <dl className="mt-4 grid gap-x-8 gap-y-4 text-[15px] leading-6 text-[#334155] sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="font-semibold text-[#1f2a44]">C. Thanh Thủy</dt>
              <dd>
                ĐT: <a href="tel:0901198756" className={CONTACT_LINK_CLASS}>0901.198.756</a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#1f2a44]">Email</dt>
              <dd>
                <a href="mailto:luuthanhthuy72@yahoo.com" className={CONTACT_LINK_CLASS}>luuthanhthuy72@yahoo.com</a>
              </dd>
              <dd>
                <a href="mailto:hoivien@vcci-hcm.org.vn" className={CONTACT_LINK_CLASS}>hoivien@vcci-hcm.org.vn</a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#1f2a44]">Điện thoại</dt>
              <dd>
                <a href="tel:02839320817" className={CONTACT_LINK_CLASS}>028. 3932 0817</a>
              </dd>
              <dd>Fax: 028. 3932 5472</dd>
            </div>
            <div>
              <dt className="font-semibold text-[#1f2a44]">Địa chỉ</dt>
              <dd>P. 306, Lầu 3, Tòa nhà VCCI, 171 Võ Thị Sáu, Phường Xuân Hoà, TP. HCM</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
