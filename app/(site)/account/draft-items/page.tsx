import type { Metadata } from "next";
import type { ReactNode } from "react";

import { DraftItemsScreen } from "@/components/account/DraftItemsScreen";
import { defaultLocale } from "@/config/i18n.config";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { ProtectedPage } from "@/lib/core/auth/ProtectedPage";
import { load } from "@/lib/core/i18n/load";

export async function generateMetadata(): Promise<Metadata> {
	const messages = await load(defaultLocale, ["authenticated"]);

	return createPageMetadata({
		noindex: true,
		pathname: "/account/draft-items",
		title: messages.authenticated.pages["draft-items"],
	});
}

export default function DraftItemsPage(): ReactNode {
	return (
		<ProtectedPage roles={["administrator", "moderator", "contributor"]}>
			<DraftItemsScreen />
		</ProtectedPage>
	);
}
