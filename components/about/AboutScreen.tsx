"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { AboutScreenLayout } from "@/components/about/AboutScreenLayout";
import { AboutScreenNavigation } from "@/components/about/AboutScreenNavigation";
import { BackgroundImage } from "@/components/about/BackgroundImage";
import { Content as ContentLayout } from "@/components/about/Content";
import { FundingNotice } from "@/components/common/FundingNotice";
import { ItemSearchBar } from "@/components/common/ItemSearchBar";
import { LastUpdatedTimestamp } from "@/components/common/LastUpdatedTimestamp";
import { Prose } from "@/components/common/Prose";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { ScreenTitle } from "@/components/common/ScreenTitle";
import { TableOfContents } from "@/components/common/TableOfContents";
import { Content } from "@/components/content/rich-text";
import type { PageData } from "@/lib/cms/get-page";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";

interface AboutScreenProps {
	id: string;
	page: PageData;
}

export function AboutScreen(props: Readonly<AboutScreenProps>): ReactNode {
	const { id, page } = props;

	const t = useTranslations();

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{ href: `/about/${id}`, label: page.title },
	];

	return (
		<PageMainContent>
			<AboutScreenLayout>
				<BackgroundImage />
				<ScreenHeader>
					<ItemSearchBar />
					<Breadcrumbs links={breadcrumbs} />
					<ScreenTitle>{page.title}</ScreenTitle>
				</ScreenHeader>
				<AboutScreenNavigation />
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
			</AboutScreenLayout>
		</PageMainContent>
	);
}
