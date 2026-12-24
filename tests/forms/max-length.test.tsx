import { renderHook } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { expect, it } from "vitest";

import { removeEmptyItemFieldsOnSubmit } from "@/components/item-form/removeEmptyItemFieldsOnSubmit";
import { useWorkflowWithStepsValidationSchema } from "@/components/item-form/useWorkflowValidationSchema";
import authenticated from "@/messages/en/authenticated.json";

function setup() {
	const { result } = renderHook(
		() => useWorkflowWithStepsValidationSchema(removeEmptyItemFieldsOnSubmit),
		{
			wrapper({ children }: { children: ReactNode }) {
				return (
					<NextIntlClientProvider locale="en" messages={{ authenticated }}>
						{children}
					</NextIntlClientProvider>
				);
			},
		},
	);
	return result.current;
}

const url = "https://example.test/";

function createValues(excess: number) {
	return {
		label: "a".repeat(1024 + excess),
		version: "a".repeat(255 + excess),
		description: "a".repeat(4096 + excess),
		accessibleAt: [url.padEnd(2048 + excess, "a")],
		properties: [
			{ type: { code: "see-also", type: "url" }, value: url.padEnd(2048 + excess, "a") },
			{ type: { code: "keyword", type: "string" }, value: "a".repeat(2048 + excess) },
		],
		composedOf: [{ label: "Step", description: "a".repeat(4096 + excess) }],
	};
}

it("accepts values up to the maximum length of the backend", async () => {
	expect(await setup()(createValues(0))).toEqual({});
});

it("reports values the backend cannot store on the field", async () => {
	const tooLong = (maximum: string, count: string) =>
		`Must not be longer than ${maximum} characters (currently ${count}).`;

	expect(await setup()(createValues(1))).toEqual({
		label: tooLong("1,024", "1,025"),
		version: tooLong("255", "256"),
		description: tooLong("4,096", "4,097"),
		accessibleAt: [tooLong("2,048", "2,049")],
		properties: [{ value: tooLong("2,048", "2,049") }, { value: tooLong("2,048", "2,049") }],
		composedOf: [{ description: tooLong("4,096", "4,097") }],
	});
});
