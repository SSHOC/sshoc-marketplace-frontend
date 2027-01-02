"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { AccountHelpText } from "@/components/account/AccountHelpText";
import { AccountLinks } from "@/components/account/AccountLinks";
import { AccountScreenLayout } from "@/components/account/AccountScreenLayout";
import { BackgroundImage } from "@/components/account/BackgroundImage";
import { Content } from "@/components/account/Content";
import { FundingNotice } from "@/components/common/FundingNotice";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { ScreenTitle } from "@/components/common/ScreenTitle";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";

export function AccountScreen(): ReactNode {
	const t = useTranslations();

	const title = t("authenticated.pages.account");

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{
			href: `/account`,
			label: t("authenticated.pages.account"),
		},
	];

	return (
		<PageMainContent>
			<AccountScreenLayout>
				<BackgroundImage />
				<ScreenHeader>
					<Breadcrumbs links={breadcrumbs} />
					<ScreenTitle>{title}</ScreenTitle>
				</ScreenHeader>
				<Content>
					<AccountHelpText />
					<AccountLinks />
				</Content>
				<FundingNotice />
			</AccountScreenLayout>
		</PageMainContent>
	);
}
