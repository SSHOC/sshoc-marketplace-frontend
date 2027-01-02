import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { ToolOrServiceScreen } from "@/components/item/ToolOrServiceScreen";
import { getCachedTool } from "@/data/sshoc/cache/get-cached-tool-or-service";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";

interface ToolOrServicePageProps {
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

async function getPageData(props: Readonly<ToolOrServicePageProps>) {
	const { persistentId } = await props.params;

	const toolOrService = persistentId !== placeholder ? await getCachedTool(persistentId) : null;

	if (toolOrService == null) {
		notFound();
	}

	return toolOrService;
}

export async function generateMetadata(props: Readonly<ToolOrServicePageProps>): Promise<Metadata> {
	const toolOrService = await getPageData(props);

	// TODO: strip markdown from description
	return createPageMetadata({
		description: toolOrService.description,
		pathname: `/tool-or-service/${toolOrService.persistentId}`,
		title: toolOrService.label,
	});
}

export default async function ToolOrServicePage(
	props: Readonly<ToolOrServicePageProps>,
): Promise<ReactNode> {
	const toolOrService = await getPageData(props);

	return (
		<ToolOrServiceScreen initialData={toolOrService} persistentId={toolOrService.persistentId} />
	);
}
