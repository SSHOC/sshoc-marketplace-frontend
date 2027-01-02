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
import { BackgroundImage } from "@/components/privacy-policy/BackgroundImage";
import { Content as ContentLayout } from "@/components/privacy-policy/Content";
import { PrivacyPolicyScreenLayout } from "@/components/privacy-policy/PrivacyPolicyScreenLayout";
import type { PageData } from "@/lib/cms/get-page";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";

interface PrivacyPolicyScreenProps {
	page: PageData;
}

export function PrivacyPolicyScreen(props: Readonly<PrivacyPolicyScreenProps>): ReactNode {
	const { page } = props;

	const t = useTranslations();

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{ href: "/privacy-policy", label: t("common.pages.privacy-policy") },
	];

	return (
		<PageMainContent>
			<PrivacyPolicyScreenLayout>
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
			</PrivacyPolicyScreenLayout>
		</PageMainContent>
	);
}
