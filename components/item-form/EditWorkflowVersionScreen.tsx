"use client";

import type { FormApi, SubmissionErrors } from "final-form";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { FundingNotice } from "@/components/common/FundingNotice";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { ScreenTitle } from "@/components/common/ScreenTitle";
import { BackgroundImage } from "@/components/item-form/BackgroundImage";
import { Content } from "@/components/item-form/Content";
import type { ItemFormValues } from "@/components/item-form/ItemForm";
import { ItemFormScreenLayout } from "@/components/item-form/ItemFormScreenLayout";
import { useCreateOrUpdateWorkflow } from "@/components/item-form/useCreateOrUpdateWorkflow";
import { useUpdateItemMeta } from "@/components/item-form/useUpdateItemMeta";
import { useWorkflowFormFields } from "@/components/item-form/useWorkflowFormFields";
import { useWorkflowFormPage } from "@/components/item-form/useWorkflowFormPage";
import { useWorkflowWithStepsValidationSchema } from "@/components/item-form/useWorkflowValidationSchema";
import { WorkflowForm } from "@/components/item-form/WorkflowForm";
import type { Workflow, WorkflowInput } from "@/data/sshoc/api/workflow";
import { useWorkflow, useWorkflowVersion } from "@/data/sshoc/hooks/workflow";
import { FORM_ERROR } from "@/lib/core/form/Form";
import { useRouter } from "@/lib/core/navigation/useRouter";
import { useSearchParams } from "@/lib/core/navigation/useSearchParams";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Centered } from "@/lib/core/ui/Centered/Centered";
import { FullPage } from "@/lib/core/ui/FullPage/FullPage";
import { ProgressSpinner } from "@/lib/core/ui/ProgressSpinner/ProgressSpinner";

type UpdateWorkflowFormValues = ItemFormValues<WorkflowInput>;

interface EditWorkflowVersionScreenProps {
	persistentId: Workflow["persistentId"];
	versionId: Workflow["id"];
}

export function EditWorkflowVersionScreen(
	props: Readonly<EditWorkflowVersionScreenProps>,
): ReactNode {
	const t = useTranslations();
	const router = useRouter();

	const { persistentId, versionId } = props;
	const searchParams = useSearchParams();
	const isDraftVersion = searchParams != null && searchParams.get("draft") != null;
	const _workflow = !isDraftVersion
		? // eslint-disable-next-line react-hooks/rules-of-hooks
			useWorkflowVersion({ persistentId, versionId }, undefined, {
				enabled: router.isReady,
				refetchOnMount: false,
				refetchOnReconnect: false,
				refetchOnWindowFocus: false,
			})
		: // eslint-disable-next-line react-hooks/rules-of-hooks
			useWorkflow({ persistentId, draft: true }, undefined, {
				enabled: router.isReady,
				refetchOnMount: false,
				refetchOnReconnect: false,
				refetchOnWindowFocus: false,
			});
	const workflow = _workflow.data;

	const { page, setPage } = useWorkflowFormPage();

	const category = workflow?.category ?? "workflow";
	const label = t(`common.item-categories.${category}.one`);
	const title = t("authenticated.forms.edit-item", {
		item:
			page.type === "workflow"
				? label
				: page.type === "steps"
					? t("common.item-categories.step.other")
					: t("common.item-categories.step.one"),
	});

	const formFields = useWorkflowFormFields();
	const validate = useWorkflowWithStepsValidationSchema();
	const meta = useUpdateItemMeta({ category });
	const createOrUpdateWorkflow = useCreateOrUpdateWorkflow(undefined, { meta });

	function onSubmit(
		values: UpdateWorkflowFormValues,
		form: FormApi<UpdateWorkflowFormValues>,
		done?: (errors?: SubmissionErrors) => void,
	) {
		delete values["__submitting__"];

		const shouldSaveAsDraft = values["__draft__"] === true;
		delete values["__draft__"];

		createOrUpdateWorkflow.mutate(
			{ data: values, draft: shouldSaveAsDraft },
			{
				onSuccess(workflow) {
					if (workflow.status === "draft") {
						// FIXME: Probably better to keep this state in useCreateOrUpdateWorkflow.
						form.batch(() => {
							form.change("persistentId", workflow.persistentId);
							form.change("status", workflow.status);
						});
						window.scrollTo(0, 0);
					} else if (workflow.status === "approved") {
						router.push(`/workflow/${workflow.persistentId}`);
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

	if (workflow == null) {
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
					<WorkflowForm
						formFields={formFields}
						name="update-item-version"
						initialValues={workflow}
						onCancel={onCancel}
						onSubmit={onSubmit}
						validate={validate}
						page={page}
						setPage={setPage}
					/>
				</Content>
				<FundingNotice />
			</ItemFormScreenLayout>
		</PageMainContent>
	);
}
