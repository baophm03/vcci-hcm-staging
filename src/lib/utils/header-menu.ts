import type { HeaderConfigRouteItem, HeaderSubMenuItem } from "@/api/vcci-news/types/route";

const sortHeaderItems = (items: HeaderConfigRouteItem[]) =>
  [...items].sort((left, right) => {
    const leftOrder = left.sort_order ?? Number.MAX_SAFE_INTEGER;
    const rightOrder = right.sort_order ?? Number.MAX_SAFE_INTEGER;

    if (leftOrder !== rightOrder) return leftOrder - rightOrder;
    return left.name.localeCompare(right.name, "vi");
  });

export function buildHeaderSubMenu(
  activeItem: HeaderConfigRouteItem | null,
  items: HeaderConfigRouteItem[],
): HeaderSubMenuItem[] {
  if (!activeItem) return [];

  const relatedItems = activeItem.parent_id
    ? items.filter((item) => item.parent_id === activeItem.parent_id)
    : items.filter((item) => item.parent_id === activeItem.id);

  return sortHeaderItems(relatedItems).map((item) => ({
    id: item.id,
    name: item.name,
    url: item.url,
  }));
}
