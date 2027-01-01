import { createProxy } from "@acdh-oeaw/cms/next/proxy";
import { type NextRequest, NextResponse } from "next/server";

import { cms, isCmsEnabled } from "@/lib/cms/server";

const handleRequest = createProxy(cms);

export function proxy(request: NextRequest): NextResponse | Promise<NextResponse> {
	if (isCmsEnabled) {
		return handleRequest(request);
	}

	const { pathname } = request.nextUrl;

	if (pathname === "/admin" || pathname.startsWith("/admin/")) {
		return NextResponse.rewrite(new URL("/404", request.url), { status: 404 });
	}

	return NextResponse.next();
}

/** All pages, but neither api routes, nor files. */
export const config = { matcher: ["/((?!api/|media/|_next/|.*\\..*).*)"] };
