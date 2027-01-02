import { cacheLife } from "next/cache";

import { type TrainingMaterial, getTrainingMaterial } from "@/data/sshoc/api/training-material";
import { isNotFoundError } from "@/data/sshoc/utils/isNotFoundError";

/**
 * Returns the published version, or `null` when there is none. Kept until the page is revalidated,
 * see `pages/api/revalidate.ts`. Other errors are thrown, so they are not cached.
 */
export async function getCachedTrainingMaterial(
	persistentId: TrainingMaterial["persistentId"],
): Promise<TrainingMaterial | null> {
	"use cache";

	try {
		const trainingMaterial = await getTrainingMaterial({ persistentId });

		cacheLife("max");

		return trainingMaterial;
	} catch (error) {
		if (isNotFoundError(error)) {
			/** Items can also be published without using this website. */
			cacheLife("minutes");

			return null;
		}

		throw error;
	}
}
