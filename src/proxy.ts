import { NextRequest, NextResponse } from "next/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";

import { resolveLegacyPostSlug } from "@/lib/legacy-post";

const intlMiddleware = createIntlMiddleware(routing);
const STATIC_FILE_PATTERN = /\.(?!html$)[a-z0-9]+$/i;

export default async function proxy(req: NextRequest) {
	const { pathname, searchParams } = req.nextUrl;

	const wpId = searchParams.get("p");
	if (wpId && /^\d+$/.test(wpId)) {
		const slug = await resolveLegacyPostSlug(`/?p=${wpId}`);
		if (slug) {
			const locale = /^\/en(?:\/|$)/.test(pathname) ? "en" : routing.defaultLocale;
			const headers = new Headers(req.headers);
			headers.set("X-NEXT-INTL-LOCALE", locale);
			return NextResponse.rewrite(new URL(`/${locale}/${slug}`, req.url), { request: { headers } });
		}
	}

	if (STATIC_FILE_PATTERN.test(pathname)) return NextResponse.next();

	return intlMiddleware(req);
}

export const config = {
	matcher: [
		"/((?!api|admin|uploads|_next/static|_next/image|images/|public/|favicon.ico|thumbnail.png|robots.txt|sitemap.xml|sitemaps/|ads.txt).*)",
	],
};
