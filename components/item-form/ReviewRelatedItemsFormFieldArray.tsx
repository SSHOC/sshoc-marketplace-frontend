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
import { ItemRelationSelect } from "@/components/item-form/ItemRelationSelect";
import { RelatedItemComboBox } from "@/components/item-form/RelatedItemComboBox";
import { ReviewFieldListItem } from "@/components/item-form/ReviewFieldListItem";
import { ReviewFieldListState } from "@/components/item-form/ReviewFieldListState";
import type { ItemFormFields } from "@/components/item-form/useItemFormFields";
import type { ItemsDiff, RelatedItemInput } from "@/data/sshoc/api/item";
import { TextField } from "@/lib/core/ui/TextField/TextField";

export interface ReviewRelatedItemsFormFieldArrayProps {
	field: ItemFormFields["fields"]["relatedItems"];
}

export function ReviewRelatedItemsFormFieldArray(
	props: ReviewRelatedItemsFormFieldArrayProps,
): ReactNode {
	const { field } = props;

	const t = useTranslations();
	const fieldArray = useFieldArray<RelatedItemInput | UndefinedLeaves<Required<RelatedItemInput>>>(
		field.name,
		{ subscription: {} },
	);

	function onAdd() {
		fieldArray.fields.push({ relation: { code: undefined }, persistentId: undefined });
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
						relation: {
							...field.fields.relation,
							name: [name, field.fields.relation.name].join("."),
							_root: [name, field.fields.relation._root].join("."),
						},
						item: {
							...field.fields.item,
							name: [name, field.fields.item.name].join("."),
							_root: name,
						},
					};

					return (
						<FormFieldListItem key={name}>
							<ReviewFieldListItem<ItemsDiff["item"]["relatedItems"][number]>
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
												label={createLabel(fieldGroup.relation.label)}
												value={value?.relation?.label}
											/>
											<TextField
												color={`review ${status}`}
												isReadOnly
												label={createLabel(fieldGroup.item.label)}
												value={value?.label}
											/>
										</FormFieldGroup>
									);
								}}
							>
								<Fragment>
									<FormFieldGroup>
										<ItemRelationSelect field={fieldGroup.relation} />
										<RelatedItemComboBox field={fieldGroup.item} />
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
