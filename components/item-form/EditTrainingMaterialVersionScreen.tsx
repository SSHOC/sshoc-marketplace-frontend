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
import { ItemForm } from "@/components/item-form/ItemForm";
import { ItemFormScreenLayout } from "@/components/item-form/ItemFormScreenLayout";
import { useCreateOrUpdateTrainingMaterial } from "@/components/item-form/useCreateOrUpdateTrainingMaterial";
import { useTrainingMaterialFormFields } from "@/components/item-form/useTrainingMaterialFormFields";
import { useTrainingMaterialValidationSchema } from "@/components/item-form/useTrainingMaterialValidationSchema";
import { useUpdateItemMeta } from "@/components/item-form/useUpdateItemMeta";
import type { TrainingMaterial, TrainingMaterialInput } from "@/data/sshoc/api/training-material";
import {
	useTrainingMaterial,
	useTrainingMaterialVersion,
} from "@/data/sshoc/hooks/training-material";
import { FORM_ERROR } from "@/lib/core/form/Form";
import { useRouter } from "@/lib/core/navigation/useRouter";
import { useSearchParams } from "@/lib/core/navigation/useSearchParams";
import { PageMainContent } from "@/lib/core/page/PageMainContent";
import { Centered } from "@/lib/core/ui/Centered/Centered";
import { FullPage } from "@/lib/core/ui/FullPage/FullPage";
import { ProgressSpinner } from "@/lib/core/ui/ProgressSpinner/ProgressSpinner";

type UpdateTrainingMaterialFormValues = ItemFormValues<TrainingMaterialInput>;

interface EditTrainingMaterialVersionScreenProps {
	persistentId: TrainingMaterial["persistentId"];
	versionId: TrainingMaterial["id"];
}

export function EditTrainingMaterialVersionScreen(
	props: Readonly<EditTrainingMaterialVersionScreenProps>,
): ReactNode {
	const t = useTranslations();
	const router = useRouter();

	const { persistentId, versionId } = props;
	const searchParams = useSearchParams();
	const isDraftVersion = searchParams != null && searchParams.get("draft") != null;
	const _trainingMaterial = !isDraftVersion
		? // eslint-disable-next-line react-hooks/rules-of-hooks
			useTrainingMaterialVersion({ persistentId, versionId }, undefined, {
				enabled: router.isReady,
				refetchOnMount: false,
				refetchOnReconnect: false,
				refetchOnWindowFocus: false,
			})
		: // eslint-disable-next-line react-hooks/rules-of-hooks
			useTrainingMaterial({ persistentId, draft: true }, undefined, {
				enabled: router.isReady,
				refetchOnMount: false,
				refetchOnReconnect: false,
				refetchOnWindowFocus: false,
			});
	const trainingMaterial = _trainingMaterial.data;

	const category = trainingMaterial?.category ?? "training-material";
	const label = t(`common.item-categories.${category}.one`);
	const title = t("authenticated.forms.edit-item", { item: label });

	const formFields = useTrainingMaterialFormFields();
	const validate = useTrainingMaterialValidationSchema();
	const meta = useUpdateItemMeta({ category });
	const createOrUpdateTrainingMaterial = useCreateOrUpdateTrainingMaterial(undefined, { meta });

	function onSubmit(
		values: UpdateTrainingMaterialFormValues,
		form: FormApi<UpdateTrainingMaterialFormValues>,
		done?: (errors?: SubmissionErrors) => void,
	) {
		delete values["__submitting__"];

		const shouldSaveAsDraft = values["__draft__"] === true;
		delete values["__draft__"];

		createOrUpdateTrainingMaterial.mutate(
			{ data: values, draft: shouldSaveAsDraft },
			{
				onSuccess(trainingMaterial) {
					if (trainingMaterial.status === "draft") {
						// FIXME: Probably better to keep this state in useCreateOrUpdateTrainingMaterial.
						form.batch(() => {
							form.change("persistentId", trainingMaterial.persistentId);
							form.change("status", trainingMaterial.status);
						});
						window.scrollTo(0, 0);
					} else if (trainingMaterial.status === "approved") {
						router.push(`/training-material/${trainingMaterial.persistentId}`);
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

	if (trainingMaterial == null) {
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
					<ItemForm<UpdateTrainingMaterialFormValues>
						formFields={formFields}
						name="update-item-version"
						initialValues={trainingMaterial}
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
