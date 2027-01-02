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
import { ToolHistorySearchResults } from "@/components/item-history/ToolHistorySearchResults";
import type { Tool } from "@/data/sshoc/api/tool-or-service";
import { useToolHistory } from "@/data/sshoc/hooks/tool-or-service";
import { isNotFoundError } from "@/data/sshoc/utils/isNotFoundError";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import type { QueryMetadata } from "@/lib/core/query/types";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";

interface ToolOrServiceHistoryScreenProps {
	persistentId: Tool["persistentId"];
}

export function ToolOrServiceHistoryScreen(
	props: Readonly<ToolOrServiceHistoryScreenProps>,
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
	const toolOrServiceHistory = useToolHistory({ persistentId }, undefined, { meta });

	const t = useTranslations();

	const toolOrService = toolOrServiceHistory.data?.find((item) => {
		return item.status === "approved";
	});
	const category = toolOrService?.category ?? "tool-or-service";
	const label = toolOrService?.label ?? t(`common.item-categories.${category}.one`);
	const title = t("authenticated.item-history.item-history", { item: label });

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{
			href: `/search?${createUrlSearchParams({ categories: [category], order: ["label"] })}`,
			label: t(`common.item-categories.${category}.other`),
		},
		{
			href: `/tool-or-service/${persistentId}`,
			label,
		},
		{
			href: `/tool-or-service/${persistentId}/history`,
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
					<ToolHistorySearchResults persistentId={persistentId} />
				</Content>
				<FundingNotice />
			</ItemHistoryScreenLayout>
		</PageMainContent>
	);
}
