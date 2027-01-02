"use client";

import { createUrlSearchParams } from "@acdh-oeaw/lib";
import { useTranslations } from "next-intl";
import { notFound } from "next/navigation";
import { Fragment, type ReactNode } from "react";

import { FundingNotice } from "@/components/common/FundingNotice";
import { ItemSearchBar } from "@/components/common/ItemSearchBar";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { BackgroundImage } from "@/components/item/BackgroundImage";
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
import { TrainingMaterialContentContributors } from "@/components/item/TrainingMaterialContentContributors";
import { TrainingMaterialControls } from "@/components/item/TrainingMaterialControls";
import { TrainingMaterialSchemaOrgMetadata } from "@/components/item/TrainingMaterialSchemaOrgMetadata";
import type { TrainingMaterial } from "@/data/sshoc/api/training-material";
import { useTrainingMaterial } from "@/data/sshoc/hooks/training-material";
import { isNotFoundError } from "@/data/sshoc/utils/isNotFoundError";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";

interface TrainingMaterialScreenProps {
	/** Fetched on the server, without authentication. */
	initialData: TrainingMaterial;
	persistentId: TrainingMaterial["persistentId"];
}

export function TrainingMaterialScreen(props: Readonly<TrainingMaterialScreenProps>): ReactNode {
	const { initialData, persistentId } = props;
	const _trainingMaterial = useTrainingMaterial({ persistentId });
	/**
	 * Not passed to the query, which would then read the current time. This is not possible when
	 * prerendering the page.
	 */
	const trainingMaterial = _trainingMaterial.data ?? initialData;

	const t = useTranslations();

	if (isNotFoundError(_trainingMaterial.error)) {
		notFound();
	}

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{
			href: `/search?${createUrlSearchParams({ categories: [trainingMaterial.category], order: ["label"] })}`,
			label: t(`common.item-categories.${trainingMaterial.category}.other`),
		},
		{
			href: `/training-material/${persistentId}`,
			label: trainingMaterial.label,
		},
	];

	return (
		<Fragment>
			<TrainingMaterialSchemaOrgMetadata trainingMaterial={trainingMaterial} />
			<PageMainContent>
				<ItemScreenLayout>
					<BackgroundImage />
					<ScreenHeader>
						<ItemSearchBar />
						<Breadcrumbs links={breadcrumbs} />
						<ItemTitle category={trainingMaterial.category} thumbnail={trainingMaterial.thumbnail}>
							{trainingMaterial.label}
						</ItemTitle>
					</ScreenHeader>
					<ItemHeader>
						<TrainingMaterialControls persistentId={trainingMaterial.persistentId} />
						<ItemDescription description={trainingMaterial.description} />
					</ItemHeader>
					<ItemInfo>
						<ItemAccessibleAtLinks
							category={trainingMaterial.category}
							links={trainingMaterial.accessibleAt}
						/>
						<ItemMetadata>
							<ItemProperties properties={trainingMaterial.properties} />
							<ItemActors actors={trainingMaterial.contributors} />
							<ItemSource source={trainingMaterial.source} id={trainingMaterial.sourceItemId} />
							<ItemExternalIds ids={trainingMaterial.externalIds} />
							<ItemDateCreated dateTime={trainingMaterial.dateCreated} />
							<ItemDateLastUpdated dateTime={trainingMaterial.dateLastUpdated} />
							{/* <Suspense fallback={<LoadingIndicator />}> */}
							<TrainingMaterialContentContributors
								persistentId={trainingMaterial.persistentId}
								versionId={trainingMaterial.id}
							/>
							{/* </Suspense> */}
							<ItemCitation item={trainingMaterial} />
						</ItemMetadata>
					</ItemInfo>
					<ItemDetails>
						<ItemMedia media={trainingMaterial.media} />
						<ItemRelatedItems items={trainingMaterial.relatedItems} />
					</ItemDetails>
					<ItemComments persistentId={trainingMaterial.persistentId} />
					<FundingNotice />
				</ItemScreenLayout>
			</PageMainContent>
		</Fragment>
	);
}
