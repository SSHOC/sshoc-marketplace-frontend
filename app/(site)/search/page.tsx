import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SearchScreen } from "@/components/search/SearchScreen";
import { defaultLocale } from "@/config/i18n.config";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { load } from "@/lib/core/i18n/load";

export async function generateMetadata(): Promise<Metadata> {
	const messages = await load(defaultLocale, ["common"]);

	return createPageMetadata({
		/** Indexing signals depend on the query string, and are sent as headers, see `next.config.ts`. */
		canonical: false,
		pathname: "/search",
		title: messages.common.pages["search"],
	});
}

export default function SearchPage(): ReactNode {
	return <SearchScreen />;
}
