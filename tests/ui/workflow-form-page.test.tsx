import { act, render, screen } from "@testing-library/react";
import { Activity } from "react";
import { expect, it } from "vitest";

import { useWorkflowFormPage } from "@/components/item-form/useWorkflowFormPage";

function Form() {
	const { page, setPage } = useWorkflowFormPage();

	return <button onClick={() => setPage({ type: "steps" })}>{page.type}</button>;
}

function App(props: { isVisible: boolean }) {
	return (
		<Activity mode={props.isVisible ? "visible" : "hidden"}>
			<Form />
		</Activity>
	);
}

it("starts with the first page again after the form was hidden", () => {
	const { rerender } = render(<App isVisible />);
	act(() => screen.getByText("workflow").click());
	expect(screen.getByText("steps")).toBeDefined();

	rerender(<App isVisible={false} />);
	rerender(<App isVisible />);
	expect(screen.getByText("workflow")).toBeDefined();
});
