import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { PublicationScreen } from "@/components/item/PublicationScreen";
import { getCachedPublication } from "@/data/sshoc/cache/get-cached-publication";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";

interface PublicationPageProps {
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

async function getPageData(props: Readonly<PublicationPageProps>) {
	const { persistentId } = await props.params;

	const publication =
		persistentId !== placeholder ? await getCachedPublication(persistentId) : null;

	if (publication == null) {
		notFound();
	}

	return publication;
}

export async function generateMetadata(props: Readonly<PublicationPageProps>): Promise<Metadata> {
	const publication = await getPageData(props);

	// TODO: strip markdown from description
	return createPageMetadata({
		description: publication.description,
		pathname: `/publication/${publication.persistentId}`,
		title: publication.label,
	});
}

export default async function PublicationPage(
	props: Readonly<PublicationPageProps>,
): Promise<ReactNode> {
	const publication = await getPageData(props);

	return <PublicationScreen initialData={publication} persistentId={publication.persistentId} />;
}
