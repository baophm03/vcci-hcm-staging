import Form from "next/form";
import { useLocale } from "next-intl";
import { Link, getPathname } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type SidebarSearchFormProps = {
  pathname: string;
  defaultValue?: string;
  keepParams?: Record<string, string | undefined | null>;
  title?: string;
  placeholder?: string;
  submitLabel?: string;
  clearLabel?: string;
  className?: string;
};

export default function SidebarSearchForm({
  pathname,
  defaultValue = "",
  keepParams = {},
  title = "Tìm kiếm",
  placeholder = "Tên bài viết ...",
  submitLabel = "Tìm kiếm",
  clearLabel = "Bỏ tìm",
  className,
}: SidebarSearchFormProps) {
  const locale = useLocale();
  const keptEntries = Object.entries(keepParams).filter((entry): entry is [string, string] => Boolean(entry[1]?.trim()));

  return (
    <Form
      action={getPathname({ href: pathname, locale })}
      scroll={false}
      className={cn(
        "order-1 rounded-[22px] border border-[#edf1f5] bg-white p-5 shadow-[0_14px_34px_rgba(17,24,39,0.05)] xl:order-none",
        className,
      )}
    >
      <h2 className="text-lg font-bold text-[#111827]">{title}</h2>
      {keptEntries.map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <Input
        key={defaultValue}
        name="q"
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-label={title}
        className="mt-4 h-11 rounded-xl border-[#edf1f5] bg-[#f8fafc] text-sm placeholder:text-gray-700"
      />
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button type="submit" className="h-11 rounded-xl bg-[#14519f] text-white hover:bg-[#0f4386]">
          {submitLabel}
        </Button>
        <Button asChild variant="outline" className="h-11 rounded-xl border-[#edf1f5] bg-white text-[#4b5563]">
          <Link href={{ pathname, query: Object.fromEntries(keptEntries) }} scroll={false}>
            {clearLabel}
          </Link>
        </Button>
      </div>
    </Form>
  );
}
