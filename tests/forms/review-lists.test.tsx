import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { expect, it, vi } from "vitest";

import { RelatedReviewItemFormSection } from "@/components/item-form/RelatedReviewItemFormSection";
import { ReviewAccessibleAtFormFieldArray } from "@/components/item-form/ReviewAccessibleAtFormFieldArray";
import { ReviewFormMetadata } from "@/components/item-form/ReviewFormMetadata";
import { useDatasetFormFields } from "@/components/item-form/useDatasetFormFields";
import type { ItemsDiff } from "@/data/sshoc/api/item";
import { Form } from "@/lib/core/form/Form";
import authenticated from "@/messages/en/authenticated.json";
import common from "@/messages/en/common.json";

vi.mock("@/components/item-form/ItemRelationSelect", () => ({ ItemRelationSelect: () => null }));
vi.mock("@/components/item-form/RelatedItemComboBox", () => ({ RelatedItemComboBox: () => null }));

/** The API omits `relation` when the item is the object of a relation whose type has no inverse. */
it("shows changed related items without relation", async () => {
	const current = { persistentId: "current", label: "Current item" };
	const suggested = { persistentId: "suggested", label: "Suggested item" };
	const empty = {
		accessibleAt: [],
		contributors: [],
		externalIds: [],
		media: [],
		properties: [],
	};
	const diff = {
		equal: false,
		item: { ...empty, relatedItems: [current] },
		other: { ...empty, relatedItems: [suggested] },
	} as unknown as ItemsDiff;

	function Fields() {
		return <RelatedReviewItemFormSection formFields={useDatasetFormFields()} />;
	}

	/** Like on the review page, the diff is already available when the form is first rendered. */
	render(
		<NextIntlClientProvider locale="en" messages={{ authenticated, common }}>
			<Form initialValues={{ relatedItems: [suggested] }} onSubmit={vi.fn()}>
				<ReviewFormMetadata diff={diff}>
					<Fields />
				</ReviewFormMetadata>
			</Form>
		</NextIntlClientProvider>,
	);

	expect(await screen.findByDisplayValue("Suggested item")).toBeTruthy();
	expect(screen.getByDisplayValue("Current item")).toBeTruthy();
});

it("keeps unreviewed changes when another list entry is removed", async () => {
	const user = userEvent.setup();
	const empty = {
		contributors: [],
		externalIds: [],
		media: [],
		properties: [],
		relatedItems: [],
	};
	const suggested = [
		"https://inserted-1.test",
		"https://inserted-2.test",
		"https://inserted-3.test",
	];
	const diff = {
		equal: false,
		item: { ...empty, accessibleAt: [] },
		other: { ...empty, accessibleAt: suggested },
	} as unknown as ItemsDiff;

	function Fields() {
		return <ReviewAccessibleAtFormFieldArray field={useDatasetFormFields().fields.accessibleAt} />;
	}

	render(
		<NextIntlClientProvider locale="en" messages={{ authenticated, common }}>
			<Form initialValues={{ accessibleAt: suggested }} onSubmit={vi.fn()}>
				<ReviewFormMetadata diff={diff}>
					<Fields />
				</ReviewFormMetadata>
			</Form>
		</NextIntlClientProvider>,
	);

	const rejectButtons = await screen.findAllByRole("button", { name: "Reject" });
	expect(rejectButtons).toHaveLength(3);

	await user.click(rejectButtons[1]!);

	expect(screen.queryByDisplayValue(suggested[1]!)).toBeNull();
	expect(screen.getByDisplayValue(suggested[0]!)).toBeTruthy();
	expect(screen.getByDisplayValue(suggested[2]!)).toBeTruthy();
	expect(screen.getAllByRole("button", { name: "Reject" })).toHaveLength(2);
});
