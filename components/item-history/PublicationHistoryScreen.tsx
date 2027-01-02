"use client";

import { createUrlSearchParams } from "@acdh-oeaw/lib";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { FundingNotice } from "@/components/common/FundingNotice";
import { ItemSearchBar } from "@/components/common/ItemSearchBar";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { ScreenTitle } from "@/components/common/ScreenTitle";
import { BackgroundImage } from "@/components/item-history/BackgroundImage";
import { Content } from "@/components/item-history/Content";
import { ItemHistoryScreenLayout } from "@/components/item-history/ItemHistoryScreenLayout";
import { PublicationHistorySearchResults } from "@/components/item-history/PublicationHistorySearchResults";
import type { Publication } from "@/data/sshoc/api/publication";
import { usePublicationHistory } from "@/data/sshoc/hooks/publication";
import { isNotFoundError } from "@/data/sshoc/utils/isNotFoundError";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import type { QueryMetadata } from "@/lib/core/query/types";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";

interface PublicationHistoryScreenProps {
	persistentId: Publication["persistentId"];
}

export function PublicationHistoryScreen(
	props: Readonly<PublicationHistoryScreenProps>,
): ReactNode {
	const { persistentId } = props;

	const meta: QueryMetadata = {
		messages: {
			error(error) {
				if (isNotFoundError(error)) {
					return false;
				}
				return undefined;
			},
		},
	};
	const publicationHistory = usePublicationHistory({ persistentId }, undefined, { meta });

	const t = useTranslations();

	const publication = publicationHistory.data?.find((item) => {
		return item.status === "approved";
	});
	const category = publication?.category ?? "publication";
	const label = publication?.label ?? t(`common.item-categories.${category}.one`);
	const title = t("authenticated.item-history.item-history", { item: label });

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{
			href: `/search?${createUrlSearchParams({ categories: [category], order: ["label"] })}`,
			label: t(`common.item-categories.${category}.other`),
		},
		{
			href: `/publication/${persistentId}`,
			label,
		},
		{
			href: `/publication/${persistentId}/history`,
			label: t("authenticated.pages.item-version-history"),
		},
	];

	return (
		<PageMainContent>
			<ItemHistoryScreenLayout>
				<BackgroundImage />
				<ScreenHeader>
					<ItemSearchBar />
					<Breadcrumbs links={breadcrumbs} />
					<ScreenTitle>{title}</ScreenTitle>
				</ScreenHeader>
				<Content>
					<PublicationHistorySearchResults persistentId={persistentId} />
				</Content>
				<FundingNotice />
			</ItemHistoryScreenLayout>
		</PageMainContent>
	);
}
