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
import { useWorkflowFormPage } from "@/components/item-form/useWorkflowFormPage";
import { WorkflowCreateForm } from "@/components/item-form/WorkflowCreateForm";
import { PageMainContent } from "@/lib/core/page/PageMainContent";

export function CreateWorkflowScreen(): ReactNode {
	const t = useTranslations();

	const { page, setPage } = useWorkflowFormPage();

	const category = "workflow";
	const label = t(`common.item-categories.${category}.one`);
	const title = t("authenticated.forms.create-item", {
		item:
			page.type === "workflow"
				? label
				: page.type === "steps"
					? t("common.item-categories.step.other")
					: t("common.item-categories.step.one"),
	});

	return (
		<PageMainContent>
			<ItemFormScreenLayout>
				<BackgroundImage />
				<ScreenHeader>
					<ScreenTitle>{title}</ScreenTitle>
				</ScreenHeader>
				<Content>
					<FormHelpText />
					<WorkflowCreateForm page={page} setPage={setPage} />
				</Content>
				<FundingNotice />
			</ItemFormScreenLayout>
		</PageMainContent>
	);
}
