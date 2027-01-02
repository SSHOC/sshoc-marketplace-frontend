import { Fragment, type ReactNode, useLayoutEffect, useState } from "react";

export interface PageMainContentProps {
	children?: ReactNode;
}

export function PageMainContent(props: PageMainContentProps): ReactNode {
	const id = "main-content";

	const [key, setKey] = useState(0);

	/**
	 * The app router does not unmount the previous page when navigating, but hides it, and shows it
	 * again when returning. Reset its state, so that forms do not keep what was entered before, e.g.
	 * the password on the sign-in page. Layout effects are cleaned up when a page is hidden.
	 *
	 * @see {@link https://nextjs.org/docs/app/guides/preserving-ui-state}
	 */
	useLayoutEffect(() => {
		return () => {
			setKey((key) => {
				return key + 1;
			});
		};
	}, []);

	return (
		<main className="outline-hidden [grid-area:page-main-content]" id={id} tabIndex={-1}>
			<Fragment key={key}>{props.children}</Fragment>
		</main>
	);
}
