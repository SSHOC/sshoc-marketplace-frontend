"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { ErrorMessage } from "@/components/common/ErrorMessage";
import { FundingNotice } from "@/components/common/FundingNotice";
import { LinkButton } from "@/components/common/LinkButton";
import { ScreenTitle } from "@/components/common/ScreenTitle";
import { BackgroundImage } from "@/components/error/BackgroundImage";
import { Content } from "@/components/error/Content";
import { ErrorScreenLayout } from "@/components/error/ErrorScreenLayout";
import { PageMainContent } from "@/lib/core/page/PageMainContent";

export function NotFoundScreen(): ReactNode {
	const t = useTranslations();

	return (
		<PageMainContent>
			<ErrorScreenLayout>
				<BackgroundImage />
				<Content>
					<ScreenTitle>{t("common.pages.page-not-found")}</ScreenTitle>
					<ErrorMessage message={t("common.page-not-found-error-message")} statusCode={404} />
					<div>
						<LinkButton href="/" color="secondary">
							{t("common.go-to-main-page")}
						</LinkButton>
					</div>
				</Content>
				<FundingNotice />
			</ErrorScreenLayout>
		</PageMainContent>
	);
}
