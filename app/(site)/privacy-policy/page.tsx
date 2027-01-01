import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { PrivacyPolicyScreen } from "@/components/privacy-policy/PrivacyPolicyScreen";
import { defaultLocale } from "@/config/i18n.config";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { getSingletonPage } from "@/lib/cms/get-page";
import { load } from "@/lib/core/i18n/load";

export async function generateMetadata(): Promise<Metadata> {
	const messages = await load(defaultLocale, ["common"]);

	return createPageMetadata({
		noindex: true,
		pathname: "/privacy-policy",
		title: messages.common.pages["privacy-policy"],
	});
}

export default async function PrivacyPolicyPage(): Promise<ReactNode> {
	const page = await getSingletonPage("privacy-policy-page");

	if (page == null) {
		notFound();
	}

	return <PrivacyPolicyScreen page={page} />;
}
