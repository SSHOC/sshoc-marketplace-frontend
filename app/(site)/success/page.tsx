import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SuccessScreen } from "@/components/success/SuccessScreen";
import { defaultLocale } from "@/config/i18n.config";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { load } from "@/lib/core/i18n/load";

export async function generateMetadata(): Promise<Metadata> {
	const messages = await load(defaultLocale, ["common"]);

	return createPageMetadata({
		noindex: true,
		pathname: "/success",
		title: messages.common.pages["success"],
	});
}

export default function SuccessPage(): ReactNode {
	return <SuccessScreen />;
}
