import { Fragment, type ReactNode } from "react";

import { useFieldState } from "@/lib/core/form/useFieldState";

export interface ReviewFieldListStateProps {
	length: number | undefined;
	name: string;
}

/**
 * Field lists are remounted when entries are added or removed. This keeps the entries registered
 * in the meantime, because the form discards review metadata of fields without subscribers.
 *
 * Must be rendered outside of the remounted list.
 */
export function ReviewFieldListState(props: ReviewFieldListStateProps): ReactNode {
	const { length = 0, name } = props;

	return (
		<Fragment>
			{Array.from({ length }, (_, index) => {
				const fieldName = `${name}[${index}]`;
				return <ReviewFieldState key={fieldName} name={fieldName} />;
			})}
		</Fragment>
	);
}

interface ReviewFieldStateProps {
	name: string;
}

function ReviewFieldState(props: ReviewFieldStateProps): ReactNode {
	useFieldState(props.name, {});

	return null;
}
