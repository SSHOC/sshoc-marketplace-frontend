import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SignUpScreen } from "@/components/auth/SignUpScreen";
import { defaultLocale } from "@/config/i18n.config";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { load } from "@/lib/core/i18n/load";

export async function generateMetadata(): Promise<Metadata> {
	const messages = await load(defaultLocale, ["common"]);

	return createPageMetadata({
		noindex: true,
		pathname: "/auth/sign-up",
		title: messages.common.pages["sign-up"],
	});
}

export default function SignUpPage(): ReactNode {
	return <SignUpScreen />;
}
