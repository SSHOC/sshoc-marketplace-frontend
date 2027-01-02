import type { ReactNode } from "react";

import { AuthenticatedMessages } from "@/lib/core/i18n/AuthenticatedMessages";

interface PublicationLayoutProps {
	children: ReactNode;
}

export default function PublicationLayout(props: Readonly<PublicationLayoutProps>): ReactNode {
	const { children } = props;

	return <AuthenticatedMessages>{children}</AuthenticatedMessages>;
}
