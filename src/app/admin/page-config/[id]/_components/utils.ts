import dayjs from "dayjs";

export const PAGE_SIZE = 10;

export function formatDateTime(value: string) {
  return value ? dayjs(value).format("DD/MM/YYYY HH:mm") : "—";
}
