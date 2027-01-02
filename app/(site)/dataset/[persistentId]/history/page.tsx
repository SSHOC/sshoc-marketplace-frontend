import type { Metadata } from "next";
import { createTranslator } from "next-intl";
import type { ReactNode } from "react";

import { DatasetHistoryScreen } from "@/components/item-history/DatasetHistoryScreen";
import { defaultLocale } from "@/config/i18n.config";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { ProtectedPage } from "@/lib/core/auth/ProtectedPage";
import { load } from "@/lib/core/i18n/load";

interface DatasetHistoryPageProps {
	params: Promise<{ persistentId: string }>;
}

/** Depends on the signed-in user, so everything is fetched on the client. */
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
	const messages = await load(defaultLocale, ["authenticated", "common"]);
	const t = createTranslator({ locale: defaultLocale, messages });

	return createPageMetadata({
		noindex: true,
		pathname: "/dataset",
		title: t("authenticated.item-history.item-history", {
			item: t("common.item-categories.dataset.one"),
		}),
	});
}

export default async function DatasetHistoryPage(
	props: Readonly<DatasetHistoryPageProps>,
): Promise<ReactNode> {
	const { persistentId } = await props.params;

	return (
		<ProtectedPage roles={["administrator", "moderator", "contributor"]}>
			<DatasetHistoryScreen persistentId={persistentId} />
		</ProtectedPage>
	);
}
