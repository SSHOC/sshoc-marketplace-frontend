import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { WorkflowScreen } from "@/components/item/WorkflowScreen";
import { getCachedWorkflow } from "@/data/sshoc/cache/get-cached-workflow";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";

interface WorkflowPageProps {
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

async function getPageData(props: Readonly<WorkflowPageProps>) {
	const { persistentId } = await props.params;

	const workflow = persistentId !== placeholder ? await getCachedWorkflow(persistentId) : null;

	if (workflow == null) {
		notFound();
	}

	return workflow;
}

export async function generateMetadata(props: Readonly<WorkflowPageProps>): Promise<Metadata> {
	const workflow = await getPageData(props);

	// TODO: strip markdown from description
	return createPageMetadata({
		description: workflow.description,
		pathname: `/workflow/${workflow.persistentId}`,
		title: workflow.label,
	});
}

export default async function WorkflowPage(props: Readonly<WorkflowPageProps>): Promise<ReactNode> {
	const workflow = await getPageData(props);

	return <WorkflowScreen initialData={workflow} persistentId={workflow.persistentId} />;
}
