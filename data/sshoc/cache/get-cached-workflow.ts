import { cacheLife } from "next/cache";

import { type Workflow, getWorkflow } from "@/data/sshoc/api/workflow";
import { isNotFoundError } from "@/data/sshoc/utils/isNotFoundError";

/**
 * Returns the published version, or `null` when there is none. Kept until the page is revalidated,
 * see `pages/api/revalidate.ts`. Other errors are thrown, so they are not cached.
 */
export async function getCachedWorkflow(
	persistentId: Workflow["persistentId"],
): Promise<Workflow | null> {
	"use cache";

	try {
		const workflow = await getWorkflow({ persistentId });

		cacheLife("max");

		return workflow;
	} catch (error) {
		if (isNotFoundError(error)) {
			/** Items can also be published without using this website. */
			cacheLife("minutes");

			return null;
		}

		throw error;
	}
}
