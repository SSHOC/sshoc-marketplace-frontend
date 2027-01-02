import type { ReactNode } from "react";

import { defaultLocale } from "@/config/i18n.config";
import { load } from "@/lib/core/i18n/load";
import { MessagesProvider } from "@/lib/core/i18n/MessagesProvider";

interface AccountLayoutProps {
	children: ReactNode;
}

export default async function AccountLayout(
	props: Readonly<AccountLayoutProps>,
): Promise<ReactNode> {
	const { children } = props;

	const messages = await load(defaultLocale, ["authenticated", "common"]);

	return <MessagesProvider messages={messages}>{children}</MessagesProvider>;
}
