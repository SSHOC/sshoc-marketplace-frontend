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
import { PublicationContentContributors } from "@/components/item/PublicationContentContributors";
import { PublicationControls } from "@/components/item/PublicationControls";
import { PublicationSchemaOrgMetadata } from "@/components/item/PublicationSchemaOrgMetadata";
import type { Publication } from "@/data/sshoc/api/publication";
import { usePublication } from "@/data/sshoc/hooks/publication";
import { isNotFoundError } from "@/data/sshoc/utils/isNotFoundError";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";

interface PublicationScreenProps {
	/** Fetched on the server, without authentication. */
	initialData: Publication;
	persistentId: Publication["persistentId"];
}

export function PublicationScreen(props: Readonly<PublicationScreenProps>): ReactNode {
	const { initialData, persistentId } = props;
	const _publication = usePublication({ persistentId });
	/**
	 * Not passed to the query, which would then read the current time. This is not possible when
	 * prerendering the page.
	 */
	const publication = _publication.data ?? initialData;

	const t = useTranslations();

	if (isNotFoundError(_publication.error)) {
		notFound();
	}

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{
			href: `/search?${createUrlSearchParams({ categories: [publication.category], order: ["label"] })}`,
			label: t(`common.item-categories.${publication.category}.other`),
		},
		{
			href: `/publication/${persistentId}`,
			label: publication.label,
		},
	];

	return (
		<Fragment>
			<PublicationSchemaOrgMetadata publication={publication} />
			<PageMainContent>
				<ItemScreenLayout>
					<BackgroundImage />
					<ScreenHeader>
						<ItemSearchBar />
						<Breadcrumbs links={breadcrumbs} />
						<ItemTitle category={publication.category} thumbnail={publication.thumbnail}>
							{publication.label}
						</ItemTitle>
					</ScreenHeader>
					<ItemHeader>
						<PublicationControls persistentId={publication.persistentId} />
						<ItemDescription description={publication.description} />
					</ItemHeader>
					<ItemInfo>
						<ItemAccessibleAtLinks
							category={publication.category}
							links={publication.accessibleAt}
						/>
						<ItemMetadata>
							<ItemProperties properties={publication.properties} />
							<ItemActors actors={publication.contributors} />
							<ItemSource source={publication.source} id={publication.sourceItemId} />
							<ItemExternalIds ids={publication.externalIds} />
							<ItemDateCreated dateTime={publication.dateCreated} />
							<ItemDateLastUpdated dateTime={publication.dateLastUpdated} />
							{/* <Suspense fallback={<LoadingIndicator />}> */}
							<PublicationContentContributors
								persistentId={publication.persistentId}
								versionId={publication.id}
							/>
							{/* </Suspense> */}
							<ItemCitation item={publication} />
						</ItemMetadata>
					</ItemInfo>
					<ItemDetails>
						<ItemMedia media={publication.media} />
						<ItemRelatedItems items={publication.relatedItems} />
					</ItemDetails>
					<ItemComments persistentId={publication.persistentId} />
					<FundingNotice />
				</ItemScreenLayout>
			</PageMainContent>
		</Fragment>
	);
}
