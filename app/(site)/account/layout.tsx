import type { ReactNode } from "react";

import { AuthenticatedMessages } from "@/lib/core/i18n/AuthenticatedMessages";

interface AccountLayoutProps {
	children: ReactNode;
}

export default function AccountLayout(props: Readonly<AccountLayoutProps>): ReactNode {
	const { children } = props;

	return <AuthenticatedMessages>{children}</AuthenticatedMessages>;
}
