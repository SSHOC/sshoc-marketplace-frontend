import { type NextRequest, NextResponse } from "next/server";

import { getSearchPageCanonicalUrl } from "@/components/search/get-search-page-canonical-url";

/**
 * The search page is statically generated, so its html is the same for every query string.
 * Indexing signals which depend on the query are therefore sent as response headers.
 */
export function proxy(request: NextRequest): NextResponse {
	const response = NextResponse.next();

	const canonicalUrl = getSearchPageCanonicalUrl(request.nextUrl.searchParams);

	if (canonicalUrl == null) {
		response.headers.set("X-Robots-Tag", "noindex");
	} else {
		response.headers.append("Link", `<${String(canonicalUrl)}>; rel="canonical"`);
	}

	return response;
}

export const config = {
	matcher: "/search",
};
