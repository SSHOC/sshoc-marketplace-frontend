"use client";

import { createUrlSearchParams } from "@acdh-oeaw/lib";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { Alert } from "@/components/common/Alert";
import { FundingNotice } from "@/components/common/FundingNotice";
import { ItemSearchBar } from "@/components/common/ItemSearchBar";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { BackgroundImage } from "@/components/item/BackgroundImage";
import { DatasetContentContributors } from "@/components/item/DatasetContentContributors";
import { DatasetVersionControls } from "@/components/item/DatasetVersionControls";
import { ItemAccessibleAtLinks } from "@/components/item/ItemAccessibleAtLinks";
import { ItemActors } from "@/components/item/ItemActors";
import { ItemDateCreated } from "@/components/item/ItemDateCreated";
import { ItemDateLastUpdated } from "@/components/item/ItemDateLastUpdated";
import { ItemDescription } from "@/components/item/ItemDescription";
import { ItemDetails } from "@/components/item/ItemDetails";
import { ItemExternalIds } from "@/components/item/ItemExternalIds";
import { ItemHeader } from "@/components/item/ItemHeader";
import { ItemInfo } from "@/components/item/ItemInfo";
import { ItemMedia } from "@/components/item/ItemMedia";
import { ItemMetadata } from "@/components/item/ItemMetadata";
import { ItemProperties } from "@/components/item/ItemProperties";
import { ItemRelatedItems } from "@/components/item/ItemRelatedItems";
import { ItemSource } from "@/components/item/ItemSource";
import { ItemTitle } from "@/components/item/ItemTitle";
import { ItemVersionScreenLayout } from "@/components/item/ItemVersionScreenLayout";
import type { Dataset } from "@/data/sshoc/api/dataset";
import { useDataset, useDatasetVersion } from "@/data/sshoc/hooks/dataset";
import { useRouter } from "@/lib/core/navigation/useRouter";
import { useSearchParams } from "@/lib/core/navigation/useSearchParams";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";
import { Centered } from "@/lib/core/ui/Centered/Centered";
import { FullPage } from "@/lib/core/ui/FullPage/FullPage";
import { ProgressSpinner } from "@/lib/core/ui/ProgressSpinner/ProgressSpinner";

interface DatasetVersionScreenProps {
	persistentId: Dataset["persistentId"];
	versionId: Dataset["id"];
}

export function DatasetVersionScreen(props: Readonly<DatasetVersionScreenProps>): ReactNode {
	const router = useRouter();
	const { persistentId, versionId } = props;
	const searchParams = useSearchParams();
	const isDraftVersion = searchParams != null && searchParams.get("draft") != null;
	const _dataset = !isDraftVersion
		? // eslint-disable-next-line react-hooks/rules-of-hooks
			useDatasetVersion({ persistentId, versionId }, undefined, { enabled: router.isReady })
		: // eslint-disable-next-line react-hooks/rules-of-hooks
			useDataset({ persistentId, draft: true }, undefined, { enabled: router.isReady });
	const dataset = _dataset.data;

	const t = useTranslations();

	const category = dataset?.category ?? "dataset";
	const categoryLabel = t(`common.item-categories.${category}.one`);
	const label = dataset?.label ?? categoryLabel;

	if (dataset == null) {
		return (
			<PageMainContent>
				<FullPage>
					<Centered>
						<ProgressSpinner />
					</Centered>
				</FullPage>
			</PageMainContent>
		);
	}

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{
			href: `/search?${createUrlSearchParams({ categories: [dataset.category], order: ["label"] })}`,
			label: t(`common.item-categories.${category}.other`),
		},
		{
			href: `/dataset/${persistentId}/versions/${versionId}`,
			label,
		},
	];

	return (
		<PageMainContent>
			<ItemVersionScreenLayout>
				<BackgroundImage />
				<Alert color="notice">
					{t("authenticated.item-status-alert", {
						category: categoryLabel,
						status: t(`common.item-status.${dataset.status}`),
					})}
				</Alert>
				<ScreenHeader>
					<ItemSearchBar />
					<Breadcrumbs links={breadcrumbs} />
					<ItemTitle category={dataset.category} thumbnail={dataset.thumbnail}>
						{dataset.label}
					</ItemTitle>
				</ScreenHeader>
				<ItemHeader>
					<DatasetVersionControls
						persistentId={dataset.persistentId}
						status={dataset.status}
						versionId={dataset.id}
					/>
					<ItemDescription description={dataset.description} />
				</ItemHeader>
				<ItemInfo>
					<ItemAccessibleAtLinks category={dataset.category} links={dataset.accessibleAt} />
					<ItemMetadata>
						<ItemProperties properties={dataset.properties} />
						<ItemActors actors={dataset.contributors} />
						<ItemSource source={dataset.source} id={dataset.sourceItemId} />
						<ItemExternalIds ids={dataset.externalIds} />
						<ItemDateCreated dateTime={dataset.dateCreated} />
						<ItemDateLastUpdated dateTime={dataset.dateLastUpdated} />
						{/* <Suspense fallback={<LoadingIndicator />}> */}
						<DatasetContentContributors
							persistentId={dataset.persistentId}
							versionId={dataset.id}
						/>
						{/* </Suspense> */}
					</ItemMetadata>
				</ItemInfo>
				<ItemDetails>
					<ItemMedia media={dataset.media} />
					<ItemRelatedItems items={dataset.relatedItems} />
				</ItemDetails>
				<FundingNotice />
			</ItemVersionScreenLayout>
		</PageMainContent>
	);
}
