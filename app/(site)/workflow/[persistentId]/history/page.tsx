import type { Metadata } from "next";
import { createTranslator } from "next-intl";
import type { ReactNode } from "react";

import { WorkflowHistoryScreen } from "@/components/item-history/WorkflowHistoryScreen";
import { defaultLocale } from "@/config/i18n.config";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { load } from "@/lib/core/i18n/load";

interface WorkflowHistoryPageProps {
	params: Promise<{ persistentId: string }>;
}

/** Public, but everything is fetched on the client, with the permissions of the signed-in user. */
export const instant = false;

export async function generateMetadata(
	props: Readonly<WorkflowHistoryPageProps>,
): Promise<Metadata> {
	const { persistentId } = await props.params;

	const messages = await load(defaultLocale, ["authenticated", "common"]);
	const t = createTranslator({ locale: defaultLocale, messages });

	return createPageMetadata({
		pathname: `/workflow/${persistentId}/history`,
		title: t("authenticated.item-history.item-history", {
			item: t("common.item-categories.workflow.one"),
		}),
	});
}

export default async function WorkflowHistoryPage(
	props: Readonly<WorkflowHistoryPageProps>,
): Promise<ReactNode> {
	const { persistentId } = await props.params;

	return <WorkflowHistoryScreen persistentId={persistentId} />;
}
