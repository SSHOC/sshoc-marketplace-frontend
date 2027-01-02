"use client";

import type { FormApi, SubmissionErrors } from "final-form";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { FundingNotice } from "@/components/common/FundingNotice";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { ScreenTitle } from "@/components/common/ScreenTitle";
import { BackgroundImage } from "@/components/item-form/BackgroundImage";
import { Content } from "@/components/item-form/Content";
import { FormHelpText } from "@/components/item-form/FormHelpText";
import type { ItemFormValues } from "@/components/item-form/ItemForm";
import { ItemForm } from "@/components/item-form/ItemForm";
import { ItemFormScreenLayout } from "@/components/item-form/ItemFormScreenLayout";
import { useCreateOrUpdateTool } from "@/components/item-form/useCreateOrUpdateTool";
import { useToolFormFields } from "@/components/item-form/useToolFormFields";
import { useToolValidationSchema } from "@/components/item-form/useToolValidationSchema";
import { useUpdateItemMeta } from "@/components/item-form/useUpdateItemMeta";
import type { Tool, ToolInput } from "@/data/sshoc/api/tool-or-service";
import { useTool } from "@/data/sshoc/hooks/tool-or-service";
import { FORM_ERROR } from "@/lib/core/form/Form";
import { useRouter } from "@/lib/core/navigation/useRouter";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Centered } from "@/lib/core/ui/Centered/Centered";
import { FullPage } from "@/lib/core/ui/FullPage/FullPage";
import { ProgressSpinner } from "@/lib/core/ui/ProgressSpinner/ProgressSpinner";

type UpdateToolOrServiceFormValues = ItemFormValues<ToolInput>;

interface EditToolOrServiceScreenProps {
	persistentId: Tool["persistentId"];
}

export function EditToolOrServiceScreen(props: Readonly<EditToolOrServiceScreenProps>): ReactNode {
	const t = useTranslations();
	const router = useRouter();

	const { persistentId } = props;
	const _toolOrService = useTool({ persistentId }, undefined, {
		refetchOnMount: false,
		refetchOnReconnect: false,
		refetchOnWindowFocus: false,
	});
	const toolOrService = _toolOrService.data;

	const category = toolOrService?.category ?? "tool-or-service";
	const label = t(`common.item-categories.${category}.one`);
	const title = t("authenticated.forms.edit-item", { item: label });

	const formFields = useToolFormFields();
	const validate = useToolValidationSchema();
	const meta = useUpdateItemMeta({ category });
	const createOrUpdateToolOrService = useCreateOrUpdateTool(undefined, { meta });

	function onSubmit(
		values: UpdateToolOrServiceFormValues,
		form: FormApi<UpdateToolOrServiceFormValues>,
		done?: (errors?: SubmissionErrors) => void,
	) {
		delete values["__submitting__"];

		const shouldSaveAsDraft = values["__draft__"] === true;
		delete values["__draft__"];

		createOrUpdateToolOrService.mutate(
			{ data: values, draft: shouldSaveAsDraft },
			{
				onSuccess(toolOrService) {
					if (toolOrService.status === "draft") {
						// FIXME: Probably better to keep this state in useCreateOrUpdateTool.
						form.batch(() => {
							form.change("persistentId", toolOrService.persistentId);
							form.change("status", toolOrService.status);
						});
						window.scrollTo(0, 0);
					} else if (toolOrService.status === "approved") {
						router.push(`/tool-or-service/${toolOrService.persistentId}`);
					} else {
						router.push(`/success`);
					}
					done?.();
				},
				onError(error) {
					done?.({ [FORM_ERROR]: String(error) });
				},
			},
		);
	}

	function onCancel() {
		router.push(`/account`);
	}

	if (toolOrService == null) {
		return (
			<PageMainContent>
				<FullPage>
					<Centered>
						<ProgressSpinner />
					</Centered>
				</FullPage>
			</PageMainContent>
		);
	}

	return (
		<PageMainContent>
			<ItemFormScreenLayout>
				<BackgroundImage />
				<ScreenHeader>
					<ScreenTitle>{title}</ScreenTitle>
				</ScreenHeader>
				<Content>
					<FormHelpText />
					<ItemForm<UpdateToolOrServiceFormValues>
						formFields={formFields}
						name="update-item"
						initialValues={toolOrService}
						onCancel={onCancel}
						onSubmit={onSubmit}
						validate={validate}
					/>
				</Content>
				<FundingNotice />
			</ItemFormScreenLayout>
		</PageMainContent>
	);
}
