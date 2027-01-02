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
import { ItemSource } from "@/components/item/ItemSource";
import { ItemTitle } from "@/components/item/ItemTitle";
import { WorkflowContentContributors } from "@/components/item/WorkflowContentContributors";
import { WorkflowControls } from "@/components/item/WorkflowControls";
import { WorkflowSchemaOrgMetadata } from "@/components/item/WorkflowSchemaOrgMetadata";
import { WorkflowScreenLayout } from "@/components/item/WorkflowScreenLayout";
import { WorkflowStepsList } from "@/components/item/WorkflowStepsList";
import type { Workflow } from "@/data/sshoc/api/workflow";
import { useWorkflow } from "@/data/sshoc/hooks/workflow";
import { isNotFoundError } from "@/data/sshoc/utils/isNotFoundError";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";

interface WorkflowScreenProps {
	/** Fetched on the server, without authentication. */
	initialData: Workflow;
	persistentId: Workflow["persistentId"];
}

export function WorkflowScreen(props: Readonly<WorkflowScreenProps>): ReactNode {
	const { initialData, persistentId } = props;
	const _workflow = useWorkflow({ persistentId });
	/**
	 * Not passed to the query, which would then read the current time. This is not possible when
	 * prerendering the page.
	 */
	const workflow = _workflow.data ?? initialData;

	const t = useTranslations();

	if (isNotFoundError(_workflow.error)) {
		notFound();
	}

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{
			href: `/search?${createUrlSearchParams({ categories: [workflow.category], order: ["label"] })}`,
			label: t(`common.item-categories.${workflow.category}.other`),
		},
		{
			href: `/workflow/${persistentId}`,
			label: workflow.label,
		},
	];

	return (
		<Fragment>
			<WorkflowSchemaOrgMetadata workflow={workflow} />
			<PageMainContent>
				<WorkflowScreenLayout>
					<BackgroundImage />
					<ScreenHeader>
						<ItemSearchBar />
						<Breadcrumbs links={breadcrumbs} />
						<ItemTitle category={workflow.category} thumbnail={workflow.thumbnail}>
							{workflow.label}
						</ItemTitle>
					</ScreenHeader>
					<ItemHeader>
						<WorkflowControls persistentId={workflow.persistentId} />
						<ItemDescription description={workflow.description} />
					</ItemHeader>
					<ItemInfo>
						<ItemAccessibleAtLinks category={workflow.category} links={workflow.accessibleAt} />
						<ItemMetadata>
							<ItemProperties properties={workflow.properties} />
							<ItemActors actors={workflow.contributors} />
							<ItemSource source={workflow.source} id={workflow.sourceItemId} />
							<ItemExternalIds ids={workflow.externalIds} />
							{/* <Suspense fallback={<LoadingIndicator />}> */}
							<WorkflowContentContributors
								persistentId={workflow.persistentId}
								versionId={workflow.id}
							/>
							{/* </Suspense> */}
							<ItemCitation item={workflow} />
						</ItemMetadata>
					</ItemInfo>
					<ItemDetails>
						<ItemMedia media={workflow.media} />
						<ItemRelatedItems items={workflow.relatedItems} />
					</ItemDetails>
					<WorkflowStepsList steps={workflow.composedOf} />
					<ItemComments persistentId={workflow.persistentId} />
					<FundingNotice />
				</WorkflowScreenLayout>
			</PageMainContent>
		</Fragment>
	);
}
