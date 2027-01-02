import type { ReactNode } from "react";

import { AuthenticatedMessages } from "@/lib/core/i18n/AuthenticatedMessages";

interface ToolOrServiceLayoutProps {
	children: ReactNode;
}

export default function ToolOrServiceLayout(props: Readonly<ToolOrServiceLayoutProps>): ReactNode {
	const { children } = props;

	return <AuthenticatedMessages>{children}</AuthenticatedMessages>;
}
