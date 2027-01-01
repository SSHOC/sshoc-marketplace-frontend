import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { TermsOfUseScreen } from "@/components/terms-of-use/TermsOfUseScreen";
import { defaultLocale } from "@/config/i18n.config";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { getSingletonPage } from "@/lib/cms/get-page";
import { load } from "@/lib/core/i18n/load";

export async function generateMetadata(): Promise<Metadata> {
	const messages = await load(defaultLocale, ["common"]);

	return createPageMetadata({
		noindex: true,
		pathname: "/terms-of-use",
		title: messages.common.pages["terms-of-use"],
	});
}

export default async function TermsOfUsePage(): Promise<ReactNode> {
	const page = await getSingletonPage("terms-of-use-page");

	if (page == null) {
		notFound();
	}

	return <TermsOfUseScreen page={page} />;
}
