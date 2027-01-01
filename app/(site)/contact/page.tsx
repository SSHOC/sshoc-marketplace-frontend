import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { ContactScreen } from "@/components/contact/ContactScreen";
import { defaultLocale } from "@/config/i18n.config";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { getSingletonPage } from "@/lib/cms/get-page";
import { load } from "@/lib/core/i18n/load";

export async function generateMetadata(): Promise<Metadata> {
	const messages = await load(defaultLocale, ["common"]);

	return createPageMetadata({
		noindex: true,
		pathname: "/contact",
		title: messages.common.pages["contact"],
	});
}

export default async function ContactPage(): Promise<ReactNode> {
	const page = await getSingletonPage("contact-page");

	if (page == null) {
		notFound();
	}

	return <ContactScreen page={page} />;
}
