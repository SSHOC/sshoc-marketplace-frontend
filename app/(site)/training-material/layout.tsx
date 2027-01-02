import type { ReactNode } from "react";

import { AuthenticatedMessages } from "@/lib/core/i18n/AuthenticatedMessages";

interface TrainingMaterialLayoutProps {
	children: ReactNode;
}

export default function TrainingMaterialLayout(
	props: Readonly<TrainingMaterialLayoutProps>,
): ReactNode {
	const { children } = props;

	return <AuthenticatedMessages>{children}</AuthenticatedMessages>;
}
