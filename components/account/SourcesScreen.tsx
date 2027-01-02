"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { AccountScreenWithoutFiltersLayout } from "@/components/account/AccountScreenWithoutFiltersLayout";
import { BackgroundImage } from "@/components/account/BackgroundImage";
import { SourcesBackgroundFetchIndicator } from "@/components/account/SourcesBackgroundFetchIndicator";
import { SourceSearchResults } from "@/components/account/SourceSearchResults";
import { SourceSearchResultsFooter } from "@/components/account/SourceSearchResultsFooter";
import { SourceSearchResultsHeader } from "@/components/account/SourceSearchResultsHeader";
import { SourcesSearchResultsCount } from "@/components/account/SourcesSearchResultsCount";
import { FundingNotice } from "@/components/common/FundingNotice";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { ScreenTitle } from "@/components/common/ScreenTitle";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";
import { SpacedRow } from "@/lib/core/ui/SpacedRow/SpacedRow";

export function SourcesScreen(): ReactNode {
	const t = useTranslations();

	const title = t("authenticated.pages.sources");

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{
			href: `/account`,
			label: t("authenticated.pages.account"),
		},
		{
			href: `/account/sources`,
			label: t("authenticated.pages.sources"),
		},
	];

	return (
		<PageMainContent>
			<AccountScreenWithoutFiltersLayout>
				<BackgroundImage />
				<ScreenHeader>
					<Breadcrumbs links={breadcrumbs} />
					<SpacedRow>
						<ScreenTitle>
							{title}
							<SourcesSearchResultsCount />
						</ScreenTitle>
						<SourcesBackgroundFetchIndicator />
					</SpacedRow>
				</ScreenHeader>
				<SourceSearchResultsHeader />
				<SourceSearchResults />
				<SourceSearchResultsFooter />
				<FundingNotice />
			</AccountScreenWithoutFiltersLayout>
		</PageMainContent>
	);
}
