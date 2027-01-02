"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { BackgroundImage } from "@/components/browse/BackgroundImage";
import { BrowseFacets } from "@/components/browse/BrowseFacets";
import { BrowseFacetValues } from "@/components/browse/BrowseFacetValues";
import { BrowseScreenLayout } from "@/components/browse/BrowseScreenLayout";
import { FundingNotice } from "@/components/common/FundingNotice";
import { ItemSearchBar } from "@/components/common/ItemSearchBar";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { ScreenTitle } from "@/components/common/ScreenTitle";
import type { ItemFacet } from "@/data/sshoc/api/item";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";

interface BrowseScreenProps {
	id: ItemFacet;
}

export function BrowseScreen(props: Readonly<BrowseScreenProps>): ReactNode {
	const { id } = props;

	const t = useTranslations();

	const title = t("common.browse.browse-facet", {
		facet: t(`common.facets.${id}.other`),
	});

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{ href: `/browse/${id}`, label: title },
	];

	return (
		<PageMainContent>
			<BrowseScreenLayout>
				<BackgroundImage />
				<ScreenHeader>
					<ItemSearchBar />
					<Breadcrumbs links={breadcrumbs} />
					<ScreenTitle>{title}</ScreenTitle>
				</ScreenHeader>
				<BrowseFacets>
					<BrowseFacetValues facet={id} />
				</BrowseFacets>
				<FundingNotice />
			</BrowseScreenLayout>
		</PageMainContent>
	);
}
