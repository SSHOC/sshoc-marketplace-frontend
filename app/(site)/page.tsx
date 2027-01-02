import type { Metadata } from "next";
import type { ReactNode } from "react";

import { HomeScreen } from "@/components/home/HomeScreen";
import { defaultLocale } from "@/config/i18n.config";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { load } from "@/lib/core/i18n/load";

export async function generateMetadata(): Promise<Metadata> {
	const messages = await load(defaultLocale, ["common"]);

	return createPageMetadata({
		pathname: "/",
		title: messages.common.pages["home"],
	});
}

export default function HomePage(): ReactNode {
	return <HomeScreen />;
}
