import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { expect, it, vi } from "vitest";

import { RelatedReviewItemFormSection } from "@/components/item-form/RelatedReviewItemFormSection";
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

	const initialValues = { relatedItems: [suggested] };
	function renderForm(diff: ItemsDiff | undefined) {
		return (
			<NextIntlClientProvider locale="en" messages={{ authenticated, common }}>
				<Form initialValues={initialValues} onSubmit={vi.fn()}>
					<ReviewFormMetadata diff={diff}>
						<Fields />
					</ReviewFormMetadata>
				</Form>
			</NextIntlClientProvider>
		);
	}

	/** The diff is attached to fields which are already registered. */
	const { rerender } = render(renderForm(undefined));
	rerender(renderForm(diff));

	expect(await screen.findByDisplayValue("Suggested item")).toBeTruthy();
	expect(screen.getByDisplayValue("Current item")).toBeTruthy();
});
