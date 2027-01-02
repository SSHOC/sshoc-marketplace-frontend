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
import { WorkflowHistorySearchResults } from "@/components/item-history/WorkflowHistorySearchResults";
import type { Workflow } from "@/data/sshoc/api/workflow";
import { useWorkflowHistory } from "@/data/sshoc/hooks/workflow";
import { isNotFoundError } from "@/data/sshoc/utils/isNotFoundError";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import type { QueryMetadata } from "@/lib/core/query/types";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";

interface WorkflowHistoryScreenProps {
	persistentId: Workflow["persistentId"];
}

export function WorkflowHistoryScreen(props: Readonly<WorkflowHistoryScreenProps>): ReactNode {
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
	const workflowHistory = useWorkflowHistory({ persistentId }, undefined, { meta });

	const t = useTranslations();

	const workflow = workflowHistory.data?.find((item) => {
		return item.status === "approved";
	});
	const category = workflow?.category ?? "workflow";
	const label = workflow?.label ?? t(`common.item-categories.${category}.one`);
	const title = t("authenticated.item-history.item-history", { item: label });

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{
			href: `/search?${createUrlSearchParams({ categories: [category], order: ["label"] })}`,
			label: t(`common.item-categories.${category}.other`),
		},
		{
			href: `/workflow/${persistentId}`,
			label,
		},
		{
			href: `/workflow/${persistentId}/history`,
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
					<WorkflowHistorySearchResults persistentId={persistentId} />
				</Content>
				<FundingNotice />
			</ItemHistoryScreenLayout>
		</PageMainContent>
	);
}
