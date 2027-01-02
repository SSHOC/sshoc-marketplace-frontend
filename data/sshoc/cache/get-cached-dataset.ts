import { cacheLife } from "next/cache";

import { type Dataset, getDataset } from "@/data/sshoc/api/dataset";
import { isNotFoundError } from "@/data/sshoc/utils/isNotFoundError";

/**
 * Returns the published version, or `null` when there is none. Kept until the page is revalidated,
 * see `pages/api/revalidate.ts`. Other errors are thrown, so they are not cached.
 */
export async function getCachedDataset(
	persistentId: Dataset["persistentId"],
): Promise<Dataset | null> {
	"use cache";

	try {
		const dataset = await getDataset({ persistentId });

		cacheLife("max");

		return dataset;
	} catch (error) {
		if (isNotFoundError(error)) {
			/** Items can also be published without using this website. */
			cacheLife("minutes");

			return null;
		}

		throw error;
	}
}
