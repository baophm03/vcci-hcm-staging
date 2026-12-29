"use client";

import { type FormEvent, type ReactNode, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useRouter } from "@/i18n/navigation";

type Option = { slug: string; name: string };
type FilterValues = { region: string; country: string; sector: string; q: string };

const CONTROL_CLASS = "h-11 w-full rounded-lg border border-[#d7e0ec] bg-white px-3 text-sm text-[#25344f]";

export function OpportunityFilter({
  pathname,
  current,
  regions,
  sectors,
}: {
  pathname: string;
  current: FilterValues;
  regions: (Option & { countries: Option[] })[];
  sectors: Option[];
}) {
  const t = useTranslations("Market");
  const router = useRouter();
  const [values, setValues] = useState(current);

  const countries = regions
    .filter((region) => !values.region || region.slug === values.region)
    .flatMap((region) => region.countries);

  // Không gửi `page` nên đổi bộ lọc luôn về trang 1
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const query = Object.fromEntries(Object.entries(values).filter(([, value]) => value.trim()));
    router.push({ pathname, query }, { scroll: false });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="my-8 grid gap-4 rounded-2xl border border-[#e5edf8] bg-[#f8fafd] p-4 sm:grid-cols-2 sm:p-5 lg:flex lg:items-end"
    >
      <Field label={t("region")}>
        <select
          value={values.region}
          onChange={(event) => setValues({ ...values, region: event.target.value, country: "" })}
          className={CONTROL_CLASS}
        >
          <option value="">{t("allRegions")}</option>
          <Options items={regions} />
        </select>
      </Field>
      <Field label={t("country")}>
        <select
          value={values.country}
          onChange={(event) => setValues({ ...values, country: event.target.value })}
          className={CONTROL_CLASS}
        >
          <option value="">{t("allCountries")}</option>
          <Options items={countries} />
        </select>
      </Field>
      {sectors.length ? (
        <Field label={t("sector")}>
          <select
            value={values.sector}
            onChange={(event) => setValues({ ...values, sector: event.target.value })}
            className={CONTROL_CLASS}
          >
            <option value="">{t("allSectors")}</option>
            <Options items={sectors} />
          </select>
        </Field>
      ) : null}
      <Field label={t("keyword")}>
        <Input
          value={values.q}
          onChange={(event) => setValues({ ...values, q: event.target.value })}
          placeholder={t("keywordPlaceholder")}
          className={CONTROL_CLASS}
        />
      </Field>
      <div className="flex gap-2">
        <Button type="submit" className="h-11 rounded-lg bg-[#14519f] px-6 text-white hover:bg-[#0f4386]">
          {t("filter")}
        </Button>
        <Button asChild variant="outline" className="h-11 rounded-lg border-[#d7e0ec] bg-white px-4 text-[#4b5563]">
          <Link href={pathname} scroll={false} onClick={() => setValues({ region: "", country: "", sector: "", q: "" })}>
            {t("clearFilter")}
          </Link>
        </Button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block min-w-0 flex-1">
      <span className="mb-1.5 block text-sm font-medium text-[#40506b]">{label}</span>
      {children}
    </label>
  );
}

function Options({ items }: { items: Option[] }) {
  return items.map((item) => (
    <option key={item.slug} value={item.slug}>
      {item.name}
    </option>
  ));
}
