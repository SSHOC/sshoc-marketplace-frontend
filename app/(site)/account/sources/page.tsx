import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SourcesScreen } from "@/components/account/SourcesScreen";
import { defaultLocale } from "@/config/i18n.config";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { ProtectedPage } from "@/lib/core/auth/ProtectedPage";
import { load } from "@/lib/core/i18n/load";

export async function generateMetadata(): Promise<Metadata> {
	const messages = await load(defaultLocale, ["authenticated"]);

	return createPageMetadata({
		noindex: true,
		pathname: "/account/sources",
		title: messages.authenticated.pages["sources"],
	});
}

export default function SourcesPage(): ReactNode {
	return (
		<ProtectedPage roles={["administrator"]}>
			<SourcesScreen />
		</ProtectedPage>
	);
}
