'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronDown, House, KeyRound, LogOut, Menu } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { usePostApiV10AuthLogout } from '@/api/vcci-news/endpoints/authentication';
import { useSidebarStore } from '@/hooks/use-admin-sidebar';
import { resolveCmsFileUrl } from '@/lib/utils/file';
import useAuthStore from '@/store/useAuthStore';
import useUserStore, { type AuthenticatedAdminUser } from '@/store/useUserStore';
import { ChangePasswordDialog } from './change-password-dialog';

const routeLabels: Record<string, string> = {
  '/admin/dashboard': 'Tổng quan',
  '/admin/base-config': 'Cấu hình chung',
  '/admin/header-config': 'Cấu hình danh mục',
  '/admin/news': 'Quản lý tin tức',
  '/admin/news-events': 'Quản lý sự kiện',
  '/admin/tags': 'Quản lý tag tìm kiếm',
  '/admin/media': 'Quản lý ảnh',
  '/admin/advertisements': 'Quản lý quảng cáo',
  '/admin/contact-management': 'Quản lý liên hệ',
  '/admin/contact-management/newsletter-emails': 'Quản lý Email đăng ký nhận thông tin',
  '/admin/contact-management/contact-requests': 'Quản lý Đơn liên hệ',
  '/admin/contact-management/membership-applications': 'Quản lý Đơn đăng ký hội viên',
  '/admin/partners': 'Quản lý Đối tác',
  '/admin/countries': 'Hồ sơ thị trường',
  '/admin/emails': 'Email nhận thông tin',
  '/admin/website-config': 'Thông tin website',
};

const currentUserRoleLabel = 'Quản trị viên';

function getTitle(pathname: string): string {
  if (routeLabels[pathname]) return routeLabels[pathname];

  for (const [prefix, label] of Object.entries(routeLabels)) {
    if (pathname.startsWith(`${prefix}/`)) return label;
  }

  return 'Quản trị';
}

function formatPrimaryRole(role?: string) {
  if (!role) return currentUserRoleLabel;

  return role
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function formatRoles(roles?: string[]) {
  if (!roles || roles.length === 0) return currentUserRoleLabel;

  return roles.map((role) => formatPrimaryRole(role)).join(', ');
}

function getDisplayName(user: AuthenticatedAdminUser | null) {
  if (!user) return currentUserRoleLabel;

  const fullName = `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim();
  return fullName || user.username || user.email || currentUserRoleLabel;
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'QT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AdminHeader() {
  const { toggle } = useSidebarStore();
  const router = useRouter();
  const pathname = usePathname();
  const title = getTitle(pathname);
  const currentUser = useUserStore((state) => state.appUser);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);

  const displayName = getDisplayName(currentUser);
  const roleLabel = formatRoles(currentUser?.roles);
  const avatarUrl = currentUser?.avatar?.path
    ? resolveCmsFileUrl(currentUser.avatar.path)
    : '';
  const initials = getInitials(displayName);

  const { mutateAsync: logoutAsync } = usePostApiV10AuthLogout({
    mutation: {
      onError: (error) => {
        console.error('Logout error:', error);
      },
    },
  });

  const handleLogout = async () => {
    try {
      await logoutAsync();
    } catch {
      // Ignore logout API failure and continue clearing local auth state.
    } finally {
      useAuthStore.getState().resetStore();
      useUserStore.getState().clearUser();
      toast.success('Đã đăng xuất khỏi trang quản trị');
      router.push('/admin/login');
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#063e8e]/10 bg-white/95 shadow-sm backdrop-blur supports-backdrop-filter:bg-white/80">
      <div className="flex min-h-16 items-center justify-between gap-3 px-3 py-2 sm:px-4 lg:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggle}
            className="text-[#063e8e]"
            title="Toggle sidebar"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h1 className="truncate text-lg font-semibold text-[#063e8e] sm:text-xl">{title}</h1>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Button asChild variant="ghost" size="icon" className="text-[#063e8e]" title="Về trang chủ">
            <Link href="/" aria-label="Về trang chủ">
              <House className="h-5 w-5" />
            </Link>
          </Button>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                title={`${displayName} - ${roleLabel}`}
                aria-label={`Mở menu tài khoản của ${displayName}`}
                className="group flex max-w-[250px] items-center gap-2.5 rounded-full border border-[#063e8e]/15 bg-[#f8fbff] py-1.5 pl-1.5 pr-2 text-left transition-colors hover:bg-[#edf4ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#063e8e]/30 data-[state=open]:bg-[#edf4ff]"
              >
                <Avatar className="h-9 w-9 border-2 border-white shadow-sm">
                  {avatarUrl ? <AvatarImage src={avatarUrl} alt={displayName} /> : null}
                  <AvatarFallback className="text-xs font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="flex min-w-0 flex-col">
                  <span className="max-w-[92px] truncate text-sm font-semibold leading-5 text-[#163b73] sm:max-w-[150px]">
                    {displayName}
                  </span>
                  <span className="max-w-[92px] truncate text-[11px] font-medium leading-4 text-gray-500 sm:max-w-[150px]">
                    {roleLabel}
                  </span>
                </span>
                <ChevronDown className="h-4 w-4 shrink-0 text-gray-500 transition-transform group-data-[state=open]:rotate-180" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              sideOffset={8}
              className="w-56"
            >
              <DropdownMenuItem onSelect={() => setChangePasswordOpen(true)}>
                <KeyRound className="h-4 w-4" />
                Đổi mật khẩu
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => void handleLogout()}
                className="text-red-600 focus:bg-red-50 focus:text-red-700"
              >
                <LogOut className="h-4 w-4" />
                Đăng xuất
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <ChangePasswordDialog open={changePasswordOpen} onOpenChange={setChangePasswordOpen} />
    </header>
  );
}
