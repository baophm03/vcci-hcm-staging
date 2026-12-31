import {
  CalendarDays,
  ClipboardCheck,
  FileStack,
  ImagePlus,
  Layers,
  LayoutDashboard,
  Mail,
  Megaphone,
  Newspaper,
  Settings,
  Sparkles,
  Tags,
  UserCog,
  Shield,
  Globe2,
  Handshake,
  Building2,
} from "lucide-react";

export type NavItem = {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  children?: NavItem[];
};

export const ADMIN_NAVIGATION: NavItem[] = [
  {
    name: "Điều hướng quản trị",
    icon: Sparkles,
    children: [
      {
        name: "Tổng quan",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
      },
      {
        name: "Cấu hình",
        icon: Settings,
        children: [
          {
            name: "Cấu hình chung",
            href: "/admin/base-config",
            icon: Settings,
          },
          {
            name: "Cấu hình danh mục",
            href: "/admin/header-config",
            icon: Layers,
          },
          {
            name: "Cấu hình trang",
            href: "/admin/page-config",
            icon: FileStack,
          },
        ],
      },
      {
        name: "Quản lý bài viết",
        icon: Newspaper,
        children: [
          {
            name: "Quản lý tin tức",
            href: "/admin/news",
            icon: Newspaper,
          },
          {
            name: "Quản lý sự kiện",
            href: "/admin/news-events",
            icon: CalendarDays,
          },
        ],
      },
      {
        name: "Duyệt bài viết",
        href: "/admin/post-approval",
        icon: ClipboardCheck,
      },
      {
        name: "Quản lý hội viên",
        href: "/admin/members",
        icon: Handshake,
      },
      {
        name: "Quản lý đối tác",
        href: "/admin/partners",
        icon: Building2,
      },
      {
        name: "Hồ sơ thị trường",
        href: "/admin/countries",
        icon: Globe2,
      },
      {
        name: "Quản lý tag tìm kiếm",
        href: "/admin/tags",
        icon: Tags,
      },
      {
        name: "Quản lý Email đăng ký",
        href: "/admin/contact-management/newsletter-emails",
        icon: Mail,
      },
      {
        name: "Quản lý ảnh",
        href: "/admin/media",
        icon: ImagePlus
      },
      {
        name: "Quản lý quảng cáo",
        href: "/admin/advertisements",
        icon: Megaphone,
      },
    ],
  },
  {
    name: "Quản trị hệ thống",
    icon: Shield,
    children: [
      {
        name: "Quản lý vai trò",
        href: "/admin/roles",
        icon: Shield,
      },
      {
        name: "Quản lý người dùng",
        href: "/admin/users",
        icon: UserCog,
      },
    ],
  },
];