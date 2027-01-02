import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { TrainingMaterialScreen } from "@/components/item/TrainingMaterialScreen";
import { getCachedTrainingMaterial } from "@/data/sshoc/cache/get-cached-training-material";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";

interface TrainingMaterialPageProps {
	params: Promise<{ persistentId: string }>;
}

/**
 * Wait for the complete page on the first request, instead of sending a loading state, which would
 * be too early to know if the item exists, and to respond with 404.
 */
export const ensureStatic = "navigation";

/** Required by `ensureStatic`, but items should only be fetched when they are requested. */
const placeholder = "_";

export function generateStaticParams(): Array<{ persistentId: string }> {
	return [{ persistentId: placeholder }];
}

async function getPageData(props: Readonly<TrainingMaterialPageProps>) {
	const { persistentId } = await props.params;

	const trainingMaterial =
		persistentId !== placeholder ? await getCachedTrainingMaterial(persistentId) : null;

	if (trainingMaterial == null) {
		notFound();
	}

	return trainingMaterial;
}

export async function generateMetadata(
	props: Readonly<TrainingMaterialPageProps>,
): Promise<Metadata> {
	const trainingMaterial = await getPageData(props);

	// TODO: strip markdown from description
	return createPageMetadata({
		description: trainingMaterial.description,
		pathname: `/training-material/${trainingMaterial.persistentId}`,
		title: trainingMaterial.label,
	});
}

export default async function TrainingMaterialPage(
	props: Readonly<TrainingMaterialPageProps>,
): Promise<ReactNode> {
	const trainingMaterial = await getPageData(props);

	return (
		<TrainingMaterialScreen
			initialData={trainingMaterial}
			persistentId={trainingMaterial.persistentId}
		/>
	);
}
