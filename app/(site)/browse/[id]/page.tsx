import type { Metadata } from "next";
import { createTranslator } from "next-intl";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { BrowseScreen } from "@/components/browse/BrowseScreen";
import { defaultLocale } from "@/config/i18n.config";
import { isItemFacet, itemFacets } from "@/data/sshoc/api/item";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { load } from "@/lib/core/i18n/load";

interface BrowsePageProps {
	params: Promise<{ id: string }>;
}

/** All known pages are prerendered, so there is no need for a loading state. */
export const instant = false;

export function generateStaticParams(): Array<{ id: string }> {
	return itemFacets.map((id) => {
		return { id };
	});
}

export async function generateMetadata(props: Readonly<BrowsePageProps>): Promise<Metadata> {
	const { id } = await props.params;

	if (!isItemFacet(id)) {
		notFound();
	}

	const messages = await load(defaultLocale, ["common"]);
	const t = createTranslator({ locale: defaultLocale, messages });

	return createPageMetadata({
		pathname: `/browse/${id}`,
		title: t("common.browse.browse-facet", { facet: t(`common.facets.${id}.other`) }),
	});
}

/** Unknown facets already respond with 404 in `proxy.ts`. */
export default async function BrowsePage(props: Readonly<BrowsePageProps>): Promise<ReactNode> {
	const { id } = await props.params;

	if (!isItemFacet(id)) {
		notFound();
	}

	return <BrowseScreen id={id} />;
}
