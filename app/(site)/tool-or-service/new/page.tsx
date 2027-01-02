import type { Metadata } from "next";
import { createTranslator } from "next-intl";
import type { ReactNode } from "react";

import { CreateToolOrServiceScreen } from "@/components/item-form/CreateToolOrServiceScreen";
import { defaultLocale } from "@/config/i18n.config";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { ProtectedPage } from "@/lib/core/auth/ProtectedPage";
import { load } from "@/lib/core/i18n/load";

export async function generateMetadata(): Promise<Metadata> {
	const messages = await load(defaultLocale, ["authenticated", "common"]);
	const t = createTranslator({ locale: defaultLocale, messages });

	return createPageMetadata({
		noindex: true,
		pathname: "/tool-or-service/new",
		title: t("authenticated.forms.create-item", {
			item: t("common.item-categories.tool-or-service.one"),
		}),
	});
}

export default function CreateToolOrServicePage(): ReactNode {
	return (
		<ProtectedPage roles={["administrator", "moderator", "contributor"]}>
			<CreateToolOrServiceScreen />
		</ProtectedPage>
	);
}
