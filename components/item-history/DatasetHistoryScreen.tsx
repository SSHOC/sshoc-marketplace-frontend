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
import { DatasetHistorySearchResults } from "@/components/item-history/DatasetHistorySearchResults";
import { ItemHistoryScreenLayout } from "@/components/item-history/ItemHistoryScreenLayout";
import type { Dataset } from "@/data/sshoc/api/dataset";
import { useDatasetHistory } from "@/data/sshoc/hooks/dataset";
import { isNotFoundError } from "@/data/sshoc/utils/isNotFoundError";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import type { QueryMetadata } from "@/lib/core/query/types";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";

interface DatasetHistoryScreenProps {
	persistentId: Dataset["persistentId"];
}

export function DatasetHistoryScreen(props: Readonly<DatasetHistoryScreenProps>): ReactNode {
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
	const datasetHistory = useDatasetHistory({ persistentId }, undefined, { meta });

	const t = useTranslations();

	const dataset = datasetHistory.data?.find((item) => {
		return item.status === "approved";
	});
	const category = dataset?.category ?? "dataset";
	const label = dataset?.label ?? t(`common.item-categories.${category}.one`);
	const title = t("authenticated.item-history.item-history", { item: label });

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{
			href: `/search?${createUrlSearchParams({ categories: [category], order: ["label"] })}`,
			label: t(`common.item-categories.${category}.other`),
		},
		{
			href: `/dataset/${persistentId}`,
			label,
		},
		{
			href: `/dataset/${persistentId}/history`,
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
					<DatasetHistorySearchResults persistentId={persistentId} />
				</Content>
				<FundingNotice />
			</ItemHistoryScreenLayout>
		</PageMainContent>
	);
}
