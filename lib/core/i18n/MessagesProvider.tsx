"use client";

import { type Messages, NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";

import { useLocale } from "@/lib/core/i18n/useLocale";

interface MessagesProviderProps {
	children: ReactNode;
	messages: Messages;
}

/**
 * Replaces the messages of the root layout, which only include those needed on public pages. The
 * provider of `next-intl` cannot be used in server components without its next.js plugin.
 */
export function MessagesProvider(props: Readonly<MessagesProviderProps>): ReactNode {
	const { children, messages } = props;

	const { locale } = useLocale();

	return (
		<NextIntlClientProvider locale={locale} messages={messages} timeZone="UTC">
			{children}
		</NextIntlClientProvider>
	);
}
