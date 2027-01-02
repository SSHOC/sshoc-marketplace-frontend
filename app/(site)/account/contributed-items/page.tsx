import type { Metadata } from "next";
import type { ReactNode } from "react";

import { ContributedItemsScreen } from "@/components/account/ContributedItemsScreen";
import { defaultLocale } from "@/config/i18n.config";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { ProtectedPage } from "@/lib/core/auth/ProtectedPage";
import { load } from "@/lib/core/i18n/load";

export async function generateMetadata(): Promise<Metadata> {
	const messages = await load(defaultLocale, ["authenticated"]);

	return createPageMetadata({
		noindex: true,
		pathname: "/account/contributed-items",
		title: messages.authenticated.pages["contributed-items"],
	});
}

export default function ContributedItemsPage(): ReactNode {
	return (
		<ProtectedPage roles={["administrator", "moderator", "contributor"]}>
			<ContributedItemsScreen />
		</ProtectedPage>
	);
}
