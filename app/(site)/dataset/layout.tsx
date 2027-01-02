import type { ReactNode } from "react";

import { AuthenticatedMessages } from "@/lib/core/i18n/AuthenticatedMessages";

interface DatasetLayoutProps {
	children: ReactNode;
}

export default function DatasetLayout(props: Readonly<DatasetLayoutProps>): ReactNode {
	const { children } = props;

	return <AuthenticatedMessages>{children}</AuthenticatedMessages>;
}
