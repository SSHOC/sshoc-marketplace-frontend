"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { AccountScreenWithoutFiltersLayout } from "@/components/account/AccountScreenWithoutFiltersLayout";
import { ActorsBackgroundFetchIndicator } from "@/components/account/ActorsBackgroundFetchIndicator";
import { ActorSearchResults } from "@/components/account/ActorSearchResults";
import { ActorSearchResultsFooter } from "@/components/account/ActorSearchResultsFooter";
import { ActorSearchResultsHeader } from "@/components/account/ActorSearchResultsHeader";
import { ActorsSearchResultsCount } from "@/components/account/ActorsSearchResultsCount";
import { BackgroundImage } from "@/components/account/BackgroundImage";
import { FundingNotice } from "@/components/common/FundingNotice";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { ScreenTitle } from "@/components/common/ScreenTitle";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";
import { SpacedRow } from "@/lib/core/ui/SpacedRow/SpacedRow";

export function ActorsScreen(): ReactNode {
	const t = useTranslations();

	const title = t("authenticated.pages.actors");

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{
			href: `/account`,
			label: t("authenticated.pages.account"),
		},
		{
			href: `/account/actors`,
			label: t("authenticated.pages.actors"),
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
							<ActorsSearchResultsCount />
						</ScreenTitle>
						<ActorsBackgroundFetchIndicator />
					</SpacedRow>
				</ScreenHeader>
				<ActorSearchResultsHeader />
				<ActorSearchResults />
				<ActorSearchResultsFooter />
				<FundingNotice />
			</AccountScreenWithoutFiltersLayout>
		</PageMainContent>
	);
}
