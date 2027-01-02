"use client";

import { createUrlSearchParams } from "@acdh-oeaw/lib";
import { useTranslations } from "next-intl";
import { notFound } from "next/navigation";
import { Fragment, type ReactNode } from "react";

import { FundingNotice } from "@/components/common/FundingNotice";
import { ItemSearchBar } from "@/components/common/ItemSearchBar";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { BackgroundImage } from "@/components/item/BackgroundImage";
import { DatasetContentContributors } from "@/components/item/DatasetContentContributors";
import { DatasetControls } from "@/components/item/DatasetControls";
import { DatasetSchemaOrgMetadata } from "@/components/item/DatasetSchemaOrgMetadata";
import { ItemAccessibleAtLinks } from "@/components/item/ItemAccessibleAtLinks";
import { ItemActors } from "@/components/item/ItemActors";
import { ItemCitation } from "@/components/item/ItemCitation";
import { ItemComments } from "@/components/item/ItemComments";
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
import { ItemScreenLayout } from "@/components/item/ItemScreenLayout";
import { ItemSource } from "@/components/item/ItemSource";
import { ItemTitle } from "@/components/item/ItemTitle";
import type { Dataset } from "@/data/sshoc/api/dataset";
import { useDataset } from "@/data/sshoc/hooks/dataset";
import { isNotFoundError } from "@/data/sshoc/utils/isNotFoundError";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";

interface DatasetScreenProps {
	/** Fetched on the server, without authentication. */
	initialData: Dataset;
	persistentId: Dataset["persistentId"];
}

export function DatasetScreen(props: Readonly<DatasetScreenProps>): ReactNode {
	const { initialData, persistentId } = props;
	const _dataset = useDataset({ persistentId });
	/**
	 * Not passed to the query, which would then read the current time. This is not possible when
	 * prerendering the page.
	 */
	const dataset = _dataset.data ?? initialData;

	const t = useTranslations();

	if (isNotFoundError(_dataset.error)) {
		notFound();
	}

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{
			href: `/search?${createUrlSearchParams({ categories: [dataset.category], order: ["label"] })}`,
			label: t(`common.item-categories.${dataset.category}.other`),
		},
		{
			href: `/dataset/${persistentId}`,
			label: dataset.label,
		},
	];

	return (
		<Fragment>
			<DatasetSchemaOrgMetadata dataset={dataset} />
			<PageMainContent>
				<ItemScreenLayout>
					<BackgroundImage />
					<ScreenHeader>
						<ItemSearchBar />
						<Breadcrumbs links={breadcrumbs} />
						<ItemTitle category={dataset.category} thumbnail={dataset.thumbnail}>
							{dataset.label}
						</ItemTitle>
					</ScreenHeader>
					<ItemHeader>
						<DatasetControls persistentId={dataset.persistentId} />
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
							<ItemCitation item={dataset} />
						</ItemMetadata>
					</ItemInfo>
					<ItemDetails>
						<ItemMedia media={dataset.media} />
						<ItemRelatedItems items={dataset.relatedItems} />
					</ItemDetails>
					<ItemComments persistentId={dataset.persistentId} />
					<FundingNotice />
				</ItemScreenLayout>
			</PageMainContent>
		</Fragment>
	);
}
