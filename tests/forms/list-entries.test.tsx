import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";

import { AccessibleAtFormFieldArray } from "@/components/item-form/AccessibleAtFormFieldArray";
import { ReviewAccessibleAtFormFieldArray } from "@/components/item-form/ReviewAccessibleAtFormFieldArray";
import { useDatasetFormFields } from "@/components/item-form/useDatasetFormFields";
import { Form } from "@/lib/core/form/Form";
import authenticated from "@/messages/en/authenticated.json";
import common from "@/messages/en/common.json";

const initialValues = { accessibleAt: ["https://first.test", "https://last.test"] };

describe.each([
	["edit", AccessibleAtFormFieldArray],
	["review", ReviewAccessibleAtFormFieldArray],
])("list entries in the %s form", (_name, FieldArray) => {
	function Fields() {
		return <FieldArray field={useDatasetFormFields().fields.accessibleAt} />;
	}

	function renderForm() {
		render(
			<NextIntlClientProvider locale="en" messages={{ authenticated, common }}>
				<Form initialValues={initialValues} onSubmit={vi.fn()}>
					<Fields />
				</Form>
			</NextIntlClientProvider>,
		);
	}

	function values() {
		return screen.getAllByRole<HTMLInputElement>("textbox").map((input) => input.value);
	}

	it("adds an empty entry after deleting one", async () => {
		const user = userEvent.setup();
		renderForm();

		await user.click(screen.getAllByRole("button", { name: /Delete|Remove/ }).at(-1)!);
		await user.click(screen.getByRole("button", { name: /^Add/ }));

		expect(values()).toEqual(["https://first.test", ""]);
	});

	it("keeps an entry cleared when adding another one", async () => {
		const user = userEvent.setup();
		renderForm();

		await user.clear(screen.getAllByRole("textbox")[0]!);
		await user.click(screen.getByRole("button", { name: /^Add/ }));

		expect(values()).toEqual(["", "https://last.test", ""]);
	});
});
