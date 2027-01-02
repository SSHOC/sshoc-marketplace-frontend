"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { AccountScreenWithoutFiltersLayout } from "@/components/account/AccountScreenWithoutFiltersLayout";
import { BackgroundImage } from "@/components/account/BackgroundImage";
import { ContributedItemsBackgroundFetchIndicator } from "@/components/account/ContributedItemsBackgroundFetchIndicator";
import { ContributedItemSearchResults } from "@/components/account/ContributedItemSearchResults";
import { ContributedItemSearchResultsFooter } from "@/components/account/ContributedItemSearchResultsFooter";
import { ContributedItemSearchResultsHeader } from "@/components/account/ContributedItemSearchResultsHeader";
import { ContributedItemsSearchResultsCount } from "@/components/account/ContributedItemsSearchResultsCount";
import { FundingNotice } from "@/components/common/FundingNotice";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { ScreenTitle } from "@/components/common/ScreenTitle";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";
import { SpacedRow } from "@/lib/core/ui/SpacedRow/SpacedRow";

export function ContributedItemsScreen(): ReactNode {
	const t = useTranslations();

	const title = t("authenticated.pages.contributed-items");

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{
			href: `/account`,
			label: t("authenticated.pages.account"),
		},
		{
			href: `/account/contributed-items`,
			label: t("authenticated.pages.contributed-items"),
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
							<ContributedItemsSearchResultsCount />
						</ScreenTitle>
						<ContributedItemsBackgroundFetchIndicator />
					</SpacedRow>
				</ScreenHeader>
				<ContributedItemSearchResultsHeader />
				<ContributedItemSearchResults />
				<ContributedItemSearchResultsFooter />
				<FundingNotice />
			</AccountScreenWithoutFiltersLayout>
		</PageMainContent>
	);
}
