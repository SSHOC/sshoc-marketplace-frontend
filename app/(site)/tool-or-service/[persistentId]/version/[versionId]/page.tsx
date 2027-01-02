import type { Metadata } from "next";
import { createTranslator } from "next-intl";
import type { ReactNode } from "react";

import { ToolOrServiceVersionScreen } from "@/components/item/ToolOrServiceVersionScreen";
import { defaultLocale } from "@/config/i18n.config";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { ProtectedPage } from "@/lib/core/auth/ProtectedPage";
import { load } from "@/lib/core/i18n/load";

interface ToolOrServiceVersionPageProps {
	params: Promise<{ persistentId: string; versionId: string }>;
}

/** Depends on the signed-in user, so everything is fetched on the client. */
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
	const messages = await load(defaultLocale, ["authenticated", "common"]);
	const t = createTranslator({ locale: defaultLocale, messages });

	return createPageMetadata({
		noindex: true,
		pathname: "/tool-or-service",
		title: t("common.item-categories.tool-or-service.one"),
	});
}

export default async function ToolOrServiceVersionPage(
	props: Readonly<ToolOrServiceVersionPageProps>,
): Promise<ReactNode> {
	const { persistentId, versionId } = await props.params;

	return (
		<ProtectedPage roles={["administrator", "moderator", "contributor"]}>
			<ToolOrServiceVersionScreen persistentId={persistentId} versionId={Number(versionId)} />
		</ProtectedPage>
	);
}
