import Image from "next/image";
import HeaderSubMenu from "@/components/base/header-sub-menu";
import { footerBranches } from "@/components/layout/main/footer-branches";
import { buildHeaderSubMenu } from "@/lib/utils/header-menu";
import type { HeaderConfigRouteItem } from "@/api/vcci-news/types/route";

type ContactUsProps = {
  title: string;
  headerItem: HeaderConfigRouteItem | null;
  headerItems: HeaderConfigRouteItem[];
};

export default function ContactUs({ title, headerItem, headerItems }: ContactUsProps) {
  const headerSubMenu = buildHeaderSubMenu(headerItem, headerItems);

  return (
    <div className="min-h-screen bg-white">
      {headerSubMenu.length ? <HeaderSubMenu items={headerSubMenu} /> : null}
      <div className="container mx-auto px-4 py-4 sm:px-6 lg:px-10 lg:pb-10">
        <h1 className="text-3xl font-bold leading-tight text-[#111827] md:text-4xl">{title}</h1>
        <div className="mb-8 mt-2 h-[3px] w-16 rounded-full bg-[#f5a400]" />
        <div className="grid gap-6 lg:grid-cols-2">
          {footerBranches.map((branch) => (
            <section key={branch.branch_name} className="flex flex-col gap-6 rounded-xl border border-[#e1e7ed] p-6 sm:flex-row sm:justify-between">
              <div className="min-w-0 space-y-2 text-base leading-7 text-[#374151]">
                <h2 className="text-lg font-bold leading-snug text-[#20408f]">{branch.branch_name}</h2>
                <p>{branch.address}</p>
                {branch.telephone ? (
                  <p>
                    Tel: <a href={`tel:${branch.telephone.replace(/\s/g, "")}`} className="text-[#14519f] hover:underline">{branch.telephone}</a>
                  </p>
                ) : null}
                {branch.fax ? <p>Fax: {branch.fax}</p> : null}
                <p>
                  Email: <a href={`mailto:${branch.email}`} className="text-[#14519f] hover:underline">{branch.email}</a>
                </p>
                {[branch.zalo, branch.facebook].map((link) =>
                  link ? (
                    <p key={link.url}>
                      <a href={link.url} target="_blank" rel="noreferrer" className="text-[#14519f] hover:underline">
                        {link.label}
                      </a>
                    </p>
                  ) : null,
                )}
              </div>
              {branch.qr_image ? (
                <Image src={branch.qr_image} alt={`QR Google Maps - ${branch.branch_name}`} width={128} height={128} className="size-32 shrink-0 object-contain" />
              ) : null}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
