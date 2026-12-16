import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { expect, it, vi } from "vitest";

import { OtherSuggestedItemVersionsFormSection } from "@/components/item-form/OtherSuggestedItemVersionsFormSection";
import { Form } from "@/lib/core/form/Form";
import authenticated from "@/messages/en/authenticated.json";
import common from "@/messages/en/common.json";

const versions = [
	{ id: 3, status: "suggested", label: "Reviewed version" },
	{ id: 2, status: "suggested", label: "Other version" },
	{ id: 1, status: "approved", label: "Approved version" },
].map((version) => {
	return {
		...version,
		persistentId: "a",
		lastInfoUpdate: "2026-01-01T00:00:00+0000",
		informationContributor: { displayName: "Contributor" },
	};
});

vi.mock("@/data/sshoc/hooks/dataset", () => ({
	useDatasetHistory(
		_params: unknown,
		_auth: unknown,
		options: { select: (data: typeof versions) => unknown },
	) {
		return { data: options.select(versions) };
	},
}));

it("links to the review page of other suggested versions", () => {
	render(
		<NextIntlClientProvider locale="en" messages={{ authenticated, common }}>
			<Form initialValues={{ category: "dataset", persistentId: "a", id: 3 }} onSubmit={vi.fn()}>
				<OtherSuggestedItemVersionsFormSection />
			</Form>
		</NextIntlClientProvider>,
	);

	const links = screen.getAllByRole("link");
	expect(links).toHaveLength(1);
	expect(links[0]!.textContent).toBe("Other version");
	expect(links[0]!.getAttribute("href")).toContain("/dataset/a/version/2/review");
});
