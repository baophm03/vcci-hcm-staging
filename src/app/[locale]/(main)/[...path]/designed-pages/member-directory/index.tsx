import HeaderSubMenu from "@/components/base/header-sub-menu";
import { buildHeaderSubMenu } from "@/lib/utils/header-menu";
import type { HeaderConfigRouteItem } from "@/api/vcci-news/types/route";

type MemberDirectoryProps = {
  headerItem: HeaderConfigRouteItem | null;
  headerItems: HeaderConfigRouteItem[];
};

export default function MemberDirectory({ headerItem, headerItems }: MemberDirectoryProps) {
  const headerSubMenu = headerItem ? buildHeaderSubMenu(headerItem, headerItems) : [];

  return (
    <>
      {headerSubMenu.length ? <HeaderSubMenu items={headerSubMenu} /> : null}
      <div className="container flex justify-center items-center h-full py-20">
        Danh bạ hội viên đang được xây dựng
      </div>
    </>
  );
}
