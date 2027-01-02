"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { FundingNotice } from "@/components/common/FundingNotice";
import { ItemSearchBar } from "@/components/common/ItemSearchBar";
import { LastUpdatedTimestamp } from "@/components/common/LastUpdatedTimestamp";
import { Prose } from "@/components/common/Prose";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { ScreenTitle } from "@/components/common/ScreenTitle";
import { Content } from "@/components/content/rich-text";
import { BackgroundImage } from "@/components/terms-of-use/BackgroundImage";
import { Content as ContentLayout } from "@/components/terms-of-use/Content";
import { TermsOfUseScreenLayout } from "@/components/terms-of-use/TermsOfUseScreenLayout";
import type { PageData } from "@/lib/cms/get-page";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";

interface TermsOfUseScreenProps {
	page: PageData;
}

export function TermsOfUseScreen(props: Readonly<TermsOfUseScreenProps>): ReactNode {
	const { page } = props;

	const t = useTranslations();

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{ href: "/terms-of-use", label: t("common.pages.terms-of-use") },
	];

	return (
		<PageMainContent>
			<TermsOfUseScreenLayout>
				<BackgroundImage />
				<ScreenHeader>
					<ItemSearchBar />
					<Breadcrumbs links={breadcrumbs} />
					<ScreenTitle>{page.title}</ScreenTitle>
				</ScreenHeader>
				<ContentLayout>
					<Prose>
						<Content content={page.content} />
					</Prose>
					{page.lastUpdatedTimestamp != null ? (
						<LastUpdatedTimestamp dateTime={page.lastUpdatedTimestamp} />
					) : null}
				</ContentLayout>
				<FundingNotice />
			</TermsOfUseScreenLayout>
		</PageMainContent>
	);
}
