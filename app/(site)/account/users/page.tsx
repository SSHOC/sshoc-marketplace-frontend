import type { Metadata } from "next";
import type { ReactNode } from "react";

import { UsersScreen } from "@/components/account/UsersScreen";
import { defaultLocale } from "@/config/i18n.config";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { ProtectedPage } from "@/lib/core/auth/ProtectedPage";
import { load } from "@/lib/core/i18n/load";

export async function generateMetadata(): Promise<Metadata> {
	const messages = await load(defaultLocale, ["authenticated"]);

	return createPageMetadata({
		noindex: true,
		pathname: "/account/users",
		title: messages.authenticated.pages["users"],
	});
}

export default function UsersPage(): ReactNode {
	return (
		<ProtectedPage roles={["administrator"]}>
			<UsersScreen />
		</ProtectedPage>
	);
}
