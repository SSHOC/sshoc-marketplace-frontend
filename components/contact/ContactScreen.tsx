"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { FundingNotice } from "@/components/common/FundingNotice";
import { ItemSearchBar } from "@/components/common/ItemSearchBar";
import { Prose } from "@/components/common/Prose";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { ScreenTitle } from "@/components/common/ScreenTitle";
import { BackgroundImage } from "@/components/contact/BackgroundImage";
import { ContactForm } from "@/components/contact/ContactForm";
import { ContactScreenLayout } from "@/components/contact/ContactScreenLayout";
import { Content as ContentLayout } from "@/components/contact/Content";
import { Content } from "@/components/content/rich-text";
import type { PageData } from "@/lib/cms/get-page";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Breadcrumbs } from "@/lib/core/ui/Breadcrumbs/Breadcrumbs";

interface ContactScreenProps {
	page: PageData;
}

export function ContactScreen(props: Readonly<ContactScreenProps>): ReactNode {
	const { page } = props;

	const t = useTranslations();

	const breadcrumbs = [
		{ href: "/", label: t("common.pages.home") },
		{ href: "/contact", label: t("common.pages.contact") },
	];

	return (
		<PageMainContent>
			<ContactScreenLayout>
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
				</ContentLayout>
				<ContactForm />
				<FundingNotice />
			</ContactScreenLayout>
		</PageMainContent>
	);
}
