"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { FundingNotice } from "@/components/common/FundingNotice";
import { ItemSearchBar } from "@/components/common/ItemSearchBar";
import { LastUpdatedTimestamp } from "@/components/common/LastUpdatedTimestamp";
import { Prose } from "@/components/common/Prose";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { ScreenTitle } from "@/components/common/ScreenTitle";
import { TableOfContents } from "@/components/common/TableOfContents";
import { Content } from "@/components/content/rich-text";
import { BackgroundImage } from "@/components/contribute/BackgroundImage";
import { Content as ContentLayout } from "@/components/contribute/Content";
import { ContributeScreenLayout } from "@/components/contribute/ContributeScreenLayout";
import { ContributeScreenNavigation } from "@/components/contribute/ContributeScreenNavigation";
import type { PageData } from "@/lib/cms/get-page";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";

interface ContributeScreenProps {
	id: string;
	page: PageData;
}

export function ContributeScreen(props: Readonly<ContributeScreenProps>): ReactNode {
	const { id, page } = props;

	const t = useTranslations();

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{ href: `/contribute/${id}`, label: page.title },
	];

	return (
		<PageMainContent>
			<ContributeScreenLayout>
				<BackgroundImage />
				<ScreenHeader>
					<ItemSearchBar />
					<Breadcrumbs links={breadcrumbs} />
					<ScreenTitle>{page.title}</ScreenTitle>
				</ScreenHeader>
				<ContributeScreenNavigation />
				<ContentLayout>
					{page.toc ? <TableOfContents tableOfContents={page.content.tableOfContents} /> : null}
					<Prose>
						<Content content={page.content} />
					</Prose>
					{page.lastUpdatedTimestamp != null ? (
						<LastUpdatedTimestamp dateTime={page.lastUpdatedTimestamp} />
					) : null}
				</ContentLayout>
				<FundingNotice />
			</ContributeScreenLayout>
		</PageMainContent>
	);
}
