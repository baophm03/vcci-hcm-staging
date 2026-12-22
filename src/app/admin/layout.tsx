'use client';

import { usePathname } from 'next/navigation';
import {
  AdminAuthLoadingScreen,
  useAdminAuthStatus,
} from '@/components/layout/admin/admin-auth-guard';
import { AdminSidebar } from '@/components/layout/admin/admin-sidebar';
import { AdminHeader } from '@/components/layout/admin/admin-header';
import { useSidebarStore } from '@/hooks/use-admin-sidebar';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';
import { AbilityProvider } from '@casl/react';
import { ability } from '@/config/casl/ability';
import { AutoPagePermissionGuard } from '@/components/shared/admin-permission-guard';
import { useSyncCurrentUser } from '@/hooks/useSyncCurrentUser';

function AdminShell({ children }: { children: React.ReactNode }) {
  const { close, isOpen } = useSidebarStore();
  useSyncCurrentUser();

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 1023px)');
    const syncSidebar = () => {
      if (mediaQuery.matches) close();
    };

    syncSidebar();
    mediaQuery.addEventListener('change', syncSidebar);

    return () => mediaQuery.removeEventListener('change', syncSidebar);
  }, [close]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f6f9ff]">
      <AdminSidebar />
      {isOpen ? (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-30 bg-slate-950/45 backdrop-blur-[1px] lg:hidden"
          onClick={close}
        />
      ) : null}
      <div
        className={cn(
          'min-w-0 transition-all duration-300',
          isOpen ? 'lg:pl-72' : 'lg:pl-24',
        )}
      >
        <AdminHeader />
        <main className="px-4 py-4 lg:px-6 lg:py-6">
          <AutoPagePermissionGuard>{children}</AutoPagePermissionGuard>
        </main>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login';
  const authStatus = useAdminAuthStatus();

  if (isLoginPage) {
    return <div
    className="min-h-screen bg-[#f8fbff]">{children}</div>;
  }

  if (authStatus === 'loading') {
    return <AdminAuthLoadingScreen />;
  }

  return (
    <AbilityProvider value={ability}>
      <AdminShell>{children}</AdminShell>
    </AbilityProvider>
  );
}
