import type { Metadata } from "next";
import { createTranslator } from "next-intl";
import type { ReactNode } from "react";

import { CreatePublicationScreen } from "@/components/item-form/CreatePublicationScreen";
import { defaultLocale } from "@/config/i18n.config";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { ProtectedPage } from "@/lib/core/auth/ProtectedPage";
import { load } from "@/lib/core/i18n/load";

export async function generateMetadata(): Promise<Metadata> {
	const messages = await load(defaultLocale, ["authenticated", "common"]);
	const t = createTranslator({ locale: defaultLocale, messages });

	return createPageMetadata({
		noindex: true,
		pathname: "/publication/new",
		title: t("authenticated.forms.create-item", {
			item: t("common.item-categories.publication.one"),
		}),
	});
}

export default function CreatePublicationPage(): ReactNode {
	return (
		<ProtectedPage roles={["administrator", "moderator", "contributor"]}>
			<CreatePublicationScreen />
		</ProtectedPage>
	);
}
