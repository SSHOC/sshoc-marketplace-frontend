import { useLayoutEffect, useState } from "react";

export type WorkflowFormPage =
	| { type: "step"; index: number; onReset: () => void }
	| { type: "steps" }
	| { type: "workflow" };

const initialPage: WorkflowFormPage = { type: "workflow" };

export function useWorkflowFormPage() {
	const [page, setPage] = useState<WorkflowFormPage>(initialPage);

	/**
	 * The app router hides previous pages instead of unmounting them. `PageMainContent` resets the
	 * form, which must then start with the first page again.
	 */
	useLayoutEffect(() => {
		return () => {
			setPage(initialPage);
		};
	}, []);

	return { page, setPage };
}
