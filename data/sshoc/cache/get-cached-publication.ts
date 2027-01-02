import { cacheLife } from "next/cache";

import { type Publication, getPublication } from "@/data/sshoc/api/publication";
import { isNotFoundError } from "@/data/sshoc/utils/isNotFoundError";

/**
 * Returns the published version, or `null` when there is none. Kept until the page is revalidated,
 * see `pages/api/revalidate.ts`. Other errors are thrown, so they are not cached.
 */
export async function getCachedPublication(
	persistentId: Publication["persistentId"],
): Promise<Publication | null> {
	"use cache";

	try {
		const publication = await getPublication({ persistentId });

		cacheLife("max");

		return publication;
	} catch (error) {
		if (isNotFoundError(error)) {
			/** Items can also be published without using this website. */
			cacheLife("minutes");

			return null;
		}

		throw error;
	}
}
