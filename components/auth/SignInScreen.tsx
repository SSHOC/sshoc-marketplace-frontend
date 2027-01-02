"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { BackgroundGradient } from "@/components/auth/BackgroundGradient";
import { BackgroundImage } from "@/components/auth/BackgroundImageSignIn";
import { SignInCard } from "@/components/auth/SignInCard";
import { SignInForm } from "@/components/auth/SignInForm";
import { SignInScreenLayout } from "@/components/auth/SignInScreenLayout";
import { FundingNotice } from "@/components/common/FundingNotice";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { ScreenTitle } from "@/components/common/ScreenTitle";
import { PageMainContent } from "@/lib/core/page/PageMainContent";

export function SignInScreen(): ReactNode {
	const t = useTranslations();

	const title = t("common.pages.sign-in");

	return (
		<PageMainContent>
			<SignInScreenLayout>
				<BackgroundGradient />
				<BackgroundImage />
				<SignInCard>
					<ScreenHeader>
						<ScreenTitle>{title}</ScreenTitle>
					</ScreenHeader>
					<SignInForm />
				</SignInCard>
				<FundingNotice />
			</SignInScreenLayout>
		</PageMainContent>
	);
}
