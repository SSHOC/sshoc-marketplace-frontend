import { useTranslations } from "next-intl";
import { Fragment, type ReactNode } from "react";
import { useFieldArray } from "react-final-form-arrays";

import { FormFieldArray } from "@/components/common/FormFieldArray";
import { FormFieldArrayControls } from "@/components/common/FormFieldArrayControls";
import { FormFieldGroup } from "@/components/common/FormFieldGroup";
import { FormFieldList } from "@/components/common/FormFieldList";
import { FormFieldListItem } from "@/components/common/FormFieldListItem";
import { FormFieldListItemControls } from "@/components/common/FormFieldListItemControls";
import { FormRecordAddButton } from "@/components/common/FormRecordAddButton";
import { FormRecordRemoveButton } from "@/components/common/FormRecordRemoveButton";
import { ItemIdentifierServiceSelect } from "@/components/item-form/ItemIdentifierServiceSelect";
import { ReviewFieldListItem } from "@/components/item-form/ReviewFieldListItem";
import { ReviewFieldListState } from "@/components/item-form/ReviewFieldListState";
import type { ItemFormFields } from "@/components/item-form/useItemFormFields";
import type { ItemExternalIdInput, ItemsDiff } from "@/data/sshoc/api/item";
import { FormTextField } from "@/lib/core/form/FormTextField";
import { TextField } from "@/lib/core/ui/TextField/TextField";

export interface ReviewExternalIdsFormFieldArrayProps {
	field: ItemFormFields["fields"]["externalIds"];
}

export function ReviewExternalIdsFormFieldArray(
	props: ReviewExternalIdsFormFieldArrayProps,
): ReactNode {
	const { field } = props;

	const t = useTranslations();
	const fieldArray = useFieldArray<ItemExternalIdInput | UndefinedLeaves<ItemExternalIdInput>>(
		field.name,
		{ subscription: {} },
	);

	function onAdd() {
		fieldArray.fields.push({ identifier: undefined, identifierService: { code: undefined } });
	}

	return (
		<FormFieldArray>
			<ReviewFieldListState name={field.name} length={fieldArray.fields.length} />
			<FormFieldList key={fieldArray.fields.length}>
				{fieldArray.fields.map((name, index) => {
					function onRemove() {
						fieldArray.fields.remove(index);
					}

					const fieldGroup = {
						identifier: {
							...field.fields.identifier,
							name: [name, field.fields.identifier.name].join("."),
						},
						identifierService: {
							...field.fields.identifierService,
							name: [name, field.fields.identifierService.name].join("."),
							_root: [name, field.fields.identifierService._root].join("."),
						},
					};

					return (
						<FormFieldListItem key={name}>
							<ReviewFieldListItem<ItemsDiff["item"]["externalIds"][number]>
								name={name}
								fields={fieldArray.fields}
								index={index}
								// eslint-disable-next-line react/no-unstable-nested-components
								review={({ createLabel, status, value }) => {
									return (
										<FormFieldGroup>
											<TextField
												color={`review ${status}`}
												isReadOnly
												label={createLabel(fieldGroup.identifierService.label)}
												value={value?.identifierService.label}
											/>
											<TextField
												color={`review ${status}`}
												isReadOnly
												label={createLabel(fieldGroup.identifier.label)}
												value={value?.identifier}
											/>
										</FormFieldGroup>
									);
								}}
							>
								<Fragment>
									<FormFieldGroup>
										<ItemIdentifierServiceSelect field={fieldGroup.identifierService} />
										<FormTextField {...fieldGroup.identifier} />
									</FormFieldGroup>
									<FormFieldListItemControls>
										<FormRecordRemoveButton
											aria-label={t("authenticated.forms.remove-field", {
												field: field.itemLabel,
											})}
											onPress={onRemove}
										>
											{t("authenticated.controls.delete")}
										</FormRecordRemoveButton>
									</FormFieldListItemControls>
								</Fragment>
							</ReviewFieldListItem>
						</FormFieldListItem>
					);
				})}
			</FormFieldList>
			<FormFieldArrayControls>
				<FormRecordAddButton onPress={onAdd}>
					{t("authenticated.forms.add-field", {
						field: field.itemLabel,
					})}
				</FormRecordAddButton>
			</FormFieldArrayControls>
		</FormFieldArray>
	);
}
