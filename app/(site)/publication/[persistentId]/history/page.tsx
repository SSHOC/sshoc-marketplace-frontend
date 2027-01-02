import type { Metadata } from "next";
import { createTranslator } from "next-intl";
import type { ReactNode } from "react";

import { PublicationHistoryScreen } from "@/components/item-history/PublicationHistoryScreen";
import { defaultLocale } from "@/config/i18n.config";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { ProtectedPage } from "@/lib/core/auth/ProtectedPage";
import { load } from "@/lib/core/i18n/load";

interface PublicationHistoryPageProps {
	params: Promise<{ persistentId: string }>;
}

/** Depends on the signed-in user, so everything is fetched on the client. */
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
	const messages = await load(defaultLocale, ["authenticated", "common"]);
	const t = createTranslator({ locale: defaultLocale, messages });

	return createPageMetadata({
		noindex: true,
		pathname: "/publication",
		title: t("authenticated.item-history.item-history", {
			item: t("common.item-categories.publication.one"),
		}),
	});
}

export default async function PublicationHistoryPage(
	props: Readonly<PublicationHistoryPageProps>,
): Promise<ReactNode> {
	const { persistentId } = await props.params;

	return (
		<ProtectedPage roles={["administrator", "moderator", "contributor"]}>
			<PublicationHistoryScreen persistentId={persistentId} />
		</ProtectedPage>
	);
}
