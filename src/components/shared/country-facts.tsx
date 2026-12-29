import { useLocale } from "next-intl";
import type { CountryFact } from "@/api/vcci-news/models/countryFact";
import { pickLocalized } from "@/lib/i18n/localize";

export default function CountryFacts({ facts, className }: { facts: CountryFact[]; className?: string }) {
  const locale = useLocale();
  if (!facts.length) return null;

  return (
    <dl className={className}>
      {facts.map((fact, index) => (
        <div key={index} className="border-b border-[#e5edf8] py-3">
          <dt className="text-sm text-[#617089]">{pickLocalized(fact.label, fact.label_en, locale)}</dt>
          <dd className="mt-0.5 font-semibold text-[#1e2f50]">{pickLocalized(fact.value, fact.value_en, locale)}</dd>
        </div>
      ))}
    </dl>
  );
}
