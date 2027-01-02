import type { Metadata } from "next";
import { createTranslator } from "next-intl";
import type { ReactNode } from "react";

import { WorkflowVersionScreen } from "@/components/item/WorkflowVersionScreen";
import { defaultLocale } from "@/config/i18n.config";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { load } from "@/lib/core/i18n/load";

interface WorkflowVersionPageProps {
	params: Promise<{ persistentId: string; versionId: string }>;
}

/** Public, but everything is fetched on the client, with the permissions of the signed-in user. */
export const instant = false;

export async function generateMetadata(
	props: Readonly<WorkflowVersionPageProps>,
): Promise<Metadata> {
	const { persistentId, versionId } = await props.params;

	const messages = await load(defaultLocale, ["authenticated", "common"]);
	const t = createTranslator({ locale: defaultLocale, messages });

	return createPageMetadata({
		pathname: `/workflow/${persistentId}/version/${versionId}`,
		title: t("common.item-categories.workflow.one"),
	});
}

export default async function WorkflowVersionPage(
	props: Readonly<WorkflowVersionPageProps>,
): Promise<ReactNode> {
	const { persistentId, versionId } = await props.params;

	return <WorkflowVersionScreen persistentId={persistentId} versionId={Number(versionId)} />;
}
