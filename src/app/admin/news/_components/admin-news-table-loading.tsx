import {
  TableCell,
  TableRow,
} from "@/components/ui/table";

export function AdminNewsTableLoading() {
  return Array.from({ length: 3 }).map((_, index) => (
    <TableRow
      key={`loading-${index}`}
      className={index % 2 === 0 ? "bg-white" : "bg-[#063e8e]/[0.03]"}
    >
      <TableCell colSpan={7} className="px-4 py-4">
        <div className="h-20 animate-pulse rounded-xl bg-[#063e8e]/10" />
      </TableCell>
    </TableRow>
  ));
}
