import { cacheLife } from "next/cache";

import { type Tool, getTool } from "@/data/sshoc/api/tool-or-service";
import { isNotFoundError } from "@/data/sshoc/utils/isNotFoundError";

/**
 * Returns the published version, or `null` when there is none. Kept until the page is revalidated,
 * see `pages/api/revalidate.ts`. Other errors are thrown, so they are not cached.
 */
export async function getCachedTool(persistentId: Tool["persistentId"]): Promise<Tool | null> {
	"use cache";

	try {
		const toolOrService = await getTool({ persistentId });

		cacheLife("max");

		return toolOrService;
	} catch (error) {
		if (isNotFoundError(error)) {
			/** Items can also be published without using this website. */
			cacheLife("minutes");

			return null;
		}

		throw error;
	}
}
