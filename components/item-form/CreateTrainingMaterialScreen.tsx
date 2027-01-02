"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { FundingNotice } from "@/components/common/FundingNotice";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { ScreenTitle } from "@/components/common/ScreenTitle";
import { BackgroundImage } from "@/components/item-form/BackgroundImage";
import { Content } from "@/components/item-form/Content";
import { FormHelpText } from "@/components/item-form/FormHelpText";
import { ItemFormScreenLayout } from "@/components/item-form/ItemFormScreenLayout";
import { TrainingMaterialCreateForm } from "@/components/item-form/TrainingMaterialCreateForm";
import { PageMainContent } from "@/lib/core/page/PageMainContent";

export function CreateTrainingMaterialScreen(): ReactNode {
	const t = useTranslations();

	const category = "training-material";
	const label = t(`common.item-categories.${category}.one`);
	const title = t("authenticated.forms.create-item", { item: label });

	return (
		<PageMainContent>
			<ItemFormScreenLayout>
				<BackgroundImage />
				<ScreenHeader>
					<ScreenTitle>{title}</ScreenTitle>
				</ScreenHeader>
				<Content>
					<FormHelpText />
					<TrainingMaterialCreateForm />
				</Content>
				<FundingNotice />
			</ItemFormScreenLayout>
		</PageMainContent>
	);
}
