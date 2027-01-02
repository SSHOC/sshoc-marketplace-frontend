"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { AccountScreenWithFiltersLayout } from "@/components/account/AccountScreenWithFiltersLayout";
import { BackgroundImage } from "@/components/account/BackgroundImage";
import { ModerateItemsBackgroundFetchIndicator } from "@/components/account/ModerateItemsBackgroundFetchIndicator";
import { ModerateItemSearchFilters } from "@/components/account/ModerateItemSearchFilters";
import { ModerateItemSearchResults } from "@/components/account/ModerateItemSearchResults";
import { ModerateItemSearchResultsFooter } from "@/components/account/ModerateItemSearchResultsFooter";
import { ModerateItemSearchResultsHeader } from "@/components/account/ModerateItemSearchResultsHeader";
import { ModerateItemsSearchResultsCount } from "@/components/account/ModerateItemsSearchResultsCount";
import { FundingNotice } from "@/components/common/FundingNotice";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { ScreenTitle } from "@/components/common/ScreenTitle";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";
import { SpacedRow } from "@/lib/core/ui/SpacedRow/SpacedRow";

export function ModerateItemsScreen(): ReactNode {
	const t = useTranslations();

	const title = t("authenticated.pages.moderate-items");

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{
			href: `/account`,
			label: t("authenticated.pages.account"),
		},
		{
			href: `/account/moderate-items`,
			label: t("authenticated.pages.moderate-items"),
		},
	];

	return (
		<PageMainContent>
			<AccountScreenWithFiltersLayout>
				<BackgroundImage />
				<ScreenHeader>
					<Breadcrumbs links={breadcrumbs} />
					<SpacedRow>
						<ScreenTitle>
							{title}
							<ModerateItemsSearchResultsCount />
						</ScreenTitle>
						<ModerateItemsBackgroundFetchIndicator />
					</SpacedRow>
				</ScreenHeader>
				<ModerateItemSearchFilters />
				<ModerateItemSearchResultsHeader />
				<ModerateItemSearchResults />
				<ModerateItemSearchResultsFooter />
				<FundingNotice />
			</AccountScreenWithFiltersLayout>
		</PageMainContent>
	);
}
