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
import { ToolOrServiceContentContributors } from "@/components/item/ToolOrServiceContentContributors";
import { ToolOrServiceControls } from "@/components/item/ToolOrServiceControls";
import { ToolOrServiceSchemaOrgMetadata } from "@/components/item/ToolOrServiceSchemaOrgMetadata";
import type { Tool } from "@/data/sshoc/api/tool-or-service";
import { useTool } from "@/data/sshoc/hooks/tool-or-service";
import { isNotFoundError } from "@/data/sshoc/utils/isNotFoundError";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";

interface ToolOrServiceScreenProps {
	/** Fetched on the server, without authentication. */
	initialData: Tool;
	persistentId: Tool["persistentId"];
}

export function ToolOrServiceScreen(props: Readonly<ToolOrServiceScreenProps>): ReactNode {
	const { initialData, persistentId } = props;
	const _toolOrService = useTool({ persistentId });
	/**
	 * Not passed to the query, which would then read the current time. This is not possible when
	 * prerendering the page.
	 */
	const toolOrService = _toolOrService.data ?? initialData;

	const t = useTranslations();

	if (isNotFoundError(_toolOrService.error)) {
		notFound();
	}

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{
			href: `/search?${createUrlSearchParams({ categories: [toolOrService.category], order: ["label"] })}`,
			label: t(`common.item-categories.${toolOrService.category}.other`),
		},
		{
			href: `/tool-or-service/${persistentId}`,
			label: toolOrService.label,
		},
	];

	return (
		<Fragment>
			<ToolOrServiceSchemaOrgMetadata toolOrService={toolOrService} />
			<PageMainContent>
				<ItemScreenLayout>
					<BackgroundImage />
					<ScreenHeader>
						<ItemSearchBar />
						<Breadcrumbs links={breadcrumbs} />
						<ItemTitle category={toolOrService.category} thumbnail={toolOrService.thumbnail}>
							{toolOrService.label}
						</ItemTitle>
					</ScreenHeader>
					<ItemHeader>
						<ToolOrServiceControls persistentId={toolOrService.persistentId} />
						<ItemDescription description={toolOrService.description} />
					</ItemHeader>
					<ItemInfo>
						<ItemAccessibleAtLinks
							category={toolOrService.category}
							links={toolOrService.accessibleAt}
						/>
						<ItemMetadata>
							<ItemProperties properties={toolOrService.properties} />
							<ItemActors actors={toolOrService.contributors} />
							<ItemSource source={toolOrService.source} id={toolOrService.sourceItemId} />
							<ItemExternalIds ids={toolOrService.externalIds} />
							{/* <Suspense fallback={<LoadingIndicator />}> */}
							<ToolOrServiceContentContributors
								persistentId={toolOrService.persistentId}
								versionId={toolOrService.id}
							/>
							{/* </Suspense> */}
							<ItemCitation item={toolOrService} />
						</ItemMetadata>
					</ItemInfo>
					<ItemDetails>
						<ItemMedia media={toolOrService.media} />
						<ItemRelatedItems items={toolOrService.relatedItems} />
					</ItemDetails>
					<ItemComments persistentId={toolOrService.persistentId} />
					<FundingNotice />
				</ItemScreenLayout>
			</PageMainContent>
		</Fragment>
	);
}
