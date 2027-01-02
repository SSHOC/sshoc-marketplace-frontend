import { createProxy } from "@acdh-oeaw/cms/next/proxy";
import { type NextRequest, NextResponse } from "next/server";

import type { ItemFacet } from "@/data/sshoc/api/item";
import { cms, isCmsEnabled } from "@/lib/cms/server";

/** Not imported from `@/data/sshoc/api/item`, to keep the api client out of the proxy. */
const itemFacets = ["activity", "keyword", "source", "language"] satisfies Array<ItemFacet>;

const handleRequest = createProxy(cms);

export function proxy(request: NextRequest): NextResponse | Promise<NextResponse> {
	const { pathname } = request.nextUrl;

	/** Calling `notFound` in the page is too late to set the status code. */
	if (pathname.startsWith("/browse/") && !isItemFacetPathname(pathname)) {
		return createNotFoundResponse(request);
	}

	if (isCmsEnabled) {
		return handleRequest(request);
	}

	if (pathname === "/admin" || pathname.startsWith("/admin/")) {
		return createNotFoundResponse(request);
	}

	return NextResponse.next();
}

function isItemFacetPathname(pathname: string): boolean {
	return itemFacets.some((facet) => {
		return pathname === `/browse/${facet}`;
	});
}

function createNotFoundResponse(request: NextRequest): NextResponse {
	return NextResponse.rewrite(new URL("/404", request.url), { status: 404 });
}

/** All pages, but neither api routes, nor files. */
export const config = { matcher: ["/((?!api/|media/|_next/|.*\\..*).*)"] };
