"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { FundingNotice } from "@/components/common/FundingNotice";
import { LinkButton } from "@/components/common/LinkButton";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { ScreenTitle } from "@/components/common/ScreenTitle";
import { BackgroundGradient } from "@/components/success/BackgroundGradient";
import { SuccessCard } from "@/components/success/SuccessCard";
import { SuccessCardControls } from "@/components/success/SuccessCardControls";
import { SuccessScreenLayout } from "@/components/success/SuccessScreenLayout";
import { PageMainContent } from "@/lib/core/page/PageMainContent";

export function SuccessScreen(): ReactNode {
	const t = useTranslations();

	return (
		<PageMainContent>
			<SuccessScreenLayout>
				<BackgroundGradient />
				<SuccessCard>
					<ScreenHeader>
						<ScreenTitle>{t("common.success.title")}</ScreenTitle>
					</ScreenHeader>
					<p>{t("common.success.message")}</p>
					<SuccessCardControls>
						<LinkButton href="/">{t("common.success.back-home")}</LinkButton>
					</SuccessCardControls>
				</SuccessCard>
				<FundingNotice />
			</SuccessScreenLayout>
		</PageMainContent>
	);
}
