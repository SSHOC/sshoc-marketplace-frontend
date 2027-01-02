import type { ReactNode } from "react";

import { defaultLocale } from "@/config/i18n.config";
import { load } from "@/lib/core/i18n/load";
import { MessagesProvider } from "@/lib/core/i18n/MessagesProvider";

interface AuthenticatedMessagesProps {
	children: ReactNode;
}

/** Adds the messages for signed-in users, which are not included in the root layout. */
export async function AuthenticatedMessages(
	props: Readonly<AuthenticatedMessagesProps>,
): Promise<ReactNode> {
	const { children } = props;

	const messages = await load(defaultLocale, ["authenticated", "common"]);

	return <MessagesProvider messages={messages}>{children}</MessagesProvider>;
}
