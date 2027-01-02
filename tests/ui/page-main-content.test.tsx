import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { Activity } from "react";
import { expect, it } from "vitest";

import { PageMainContent } from "@/lib/core/page/PageMainContent";

it("does not keep form values when the page is hidden", async () => {
	function App(props: { isVisible: boolean }) {
		return (
			<Activity mode={props.isVisible ? "visible" : "hidden"}>
				<PageMainContent>
					<input aria-label="Password" />
				</PageMainContent>
			</Activity>
		);
	}

	const { rerender } = render(<App isVisible />);
	const input = screen.getByLabelText<HTMLInputElement>("Password");
	await userEvent.type(input, "secret");
	rerender(<App isVisible={true} />);
	expect(screen.getByLabelText<HTMLInputElement>("Password").value).toBe("secret");

	rerender(<App isVisible={false} />);
	expect(screen.getByLabelText<HTMLInputElement>("Password").value).toBe("");
	rerender(<App isVisible />);
	expect(screen.getByLabelText<HTMLInputElement>("Password").value).toBe("");
});
