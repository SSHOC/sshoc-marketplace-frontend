import type { CreateUrlSearchParamsParams } from "@acdh-oeaw/lib";
import { createUrl, createUrlSearchParams } from "@acdh-oeaw/lib";

import type { Locale } from "@/config/i18n.config";
import { baseUrl } from "@/config/site.config";

export function createSiteUrl(init: {
	pathname?: string;
	searchParams?: CreateUrlSearchParamsParams;
	hash?: string;
	locale?: Locale | undefined;
}): URL {
	const pathname =
		init.locale == null
			? (init.pathname ?? "")
			: init.pathname == null
				? init.locale
				: init.pathname.startsWith("/")
					? ["/", init.locale, init.pathname].join("")
					: [init.locale, init.pathname].join("/");

	return createUrl({
		baseUrl,
		pathname,
		searchParams: init.searchParams != null ? createUrlSearchParams(init.searchParams) : undefined,
		hash: init.hash,
	});
}
