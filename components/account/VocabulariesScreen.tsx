"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { AccountScreenWithFiltersLayout } from "@/components/account/AccountScreenWithFiltersLayout";
import { BackgroundImage } from "@/components/account/BackgroundImage";
import { VocabulariesBackgroundFetchIndicator } from "@/components/account/VocabulariesBackgroundFetchIndicator";
import { VocabulariesSearchResultsCount } from "@/components/account/VocabulariesSearchResultsCount";
import { VocabularySearchFilters } from "@/components/account/VocabularySearchFilters";
import { VocabularySearchResults } from "@/components/account/VocabularySearchResults";
import { VocabularySearchResultsFooter } from "@/components/account/VocabularySearchResultsFooter";
import { VocabularySearchResultsHeader } from "@/components/account/VocabularySearchResultsHeader";
import { FundingNotice } from "@/components/common/FundingNotice";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { ScreenTitle } from "@/components/common/ScreenTitle";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";
import { SpacedRow } from "@/lib/core/ui/SpacedRow/SpacedRow";

export function VocabulariesScreen(): ReactNode {
	const t = useTranslations();

	const title = t("authenticated.pages.vocabularies");

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{
			href: `/account`,
			label: t("authenticated.pages.account"),
		},
		{
			href: `/account/vocabularies`,
			label: t("authenticated.pages.vocabularies"),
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
							<VocabulariesSearchResultsCount />
						</ScreenTitle>
						<VocabulariesBackgroundFetchIndicator />
					</SpacedRow>
				</ScreenHeader>
				<VocabularySearchFilters />
				<VocabularySearchResultsHeader />
				<VocabularySearchResults />
				<VocabularySearchResultsFooter />
				<FundingNotice />
			</AccountScreenWithFiltersLayout>
		</PageMainContent>
	);
}
