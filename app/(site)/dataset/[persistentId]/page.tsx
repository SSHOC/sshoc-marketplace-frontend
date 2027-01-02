import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { DatasetScreen } from "@/components/item/DatasetScreen";
import { getCachedDataset } from "@/data/sshoc/cache/get-cached-dataset";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";

interface DatasetPageProps {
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

async function getPageData(props: Readonly<DatasetPageProps>) {
	const { persistentId } = await props.params;

	const dataset = persistentId !== placeholder ? await getCachedDataset(persistentId) : null;

	if (dataset == null) {
		notFound();
	}

	return dataset;
}

export async function generateMetadata(props: Readonly<DatasetPageProps>): Promise<Metadata> {
	const dataset = await getPageData(props);

	// TODO: strip markdown from description
	return createPageMetadata({
		description: dataset.description,
		pathname: `/dataset/${dataset.persistentId}`,
		title: dataset.label,
	});
}

export default async function DatasetPage(props: Readonly<DatasetPageProps>): Promise<ReactNode> {
	const dataset = await getPageData(props);

	return <DatasetScreen initialData={dataset} persistentId={dataset.persistentId} />;
}
