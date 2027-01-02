import type { ReactNode } from "react";

import { AuthenticatedMessages } from "@/lib/core/i18n/AuthenticatedMessages";

interface WorkflowLayoutProps {
	children: ReactNode;
}

export default function WorkflowLayout(props: Readonly<WorkflowLayoutProps>): ReactNode {
	const { children } = props;

	return <AuthenticatedMessages>{children}</AuthenticatedMessages>;
}
