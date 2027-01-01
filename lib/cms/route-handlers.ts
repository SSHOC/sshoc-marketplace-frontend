import { createRouteHandlers } from "@acdh-oeaw/cms/next";

import { cms, isCmsEnabled } from "@/lib/cms/server";

type RouteHandlers = ReturnType<typeof createRouteHandlers>;

/** Serves files of the media library, which is also needed when the cms is not enabled. */
export const mediaHandlers: RouteHandlers = createRouteHandlers(cms);

function handleDisabled(): Promise<Response> {
	return Promise.resolve(new Response(null, { status: 404 }));
}

/** For the api of the admin ui, and webhooks. */
export const cmsHandlers: RouteHandlers = isCmsEnabled
	? mediaHandlers
	: {
			DELETE: handleDisabled,
			GET: handleDisabled,
			HEAD: handleDisabled,
			POST: handleDisabled,
			PUT: handleDisabled,
		};
