"use client";

import { useTranslations } from "next-intl";
import { Fragment, type ReactNode, useEffect } from "react";

import type { UserRole } from "@/data/sshoc/api/user";
import { useCurrentUser } from "@/data/sshoc/hooks/auth";
import { useAuth } from "@/lib/core/auth/useAuth";
import { AuthorizationError } from "@/lib/core/error/AuthorizationError";
import { useRouter } from "@/lib/core/navigation/useRouter";
import { Centered } from "@/lib/core/ui/Centered/Centered";
import { FullPage } from "@/lib/core/ui/FullPage/FullPage";
import { LoadingIndicator } from "@/lib/core/ui/LoadingIndicator/LoadingIndicator";

interface ProtectedPageProps {
	children: ReactNode;
	roles: Array<UserRole>;
}

/**
 * Same as `isPageAccessible` on page components, which only works in the pages router. Accepts
 * roles instead of a function, because server components can only pass serializable props.
 *
 * This only hides the user interface: children rendered on the server are still sent to the
 * client, so they must not include data which requires authentication.
 */
export function ProtectedPage(props: Readonly<ProtectedPageProps>): ReactNode {
	const { children, roles } = props;

	const t = useTranslations();
	const router = useRouter();
	const { isSignedIn, isSignedOut } = useAuth();
	const currentUser = useCurrentUser();

	useEffect(() => {
		if (isSignedOut) {
			void router.replace("/");
		}
	}, [isSignedOut, router]);

	if (!isSignedIn || currentUser.isLoading) {
		return (
			<FullPage>
				<Centered>
					<LoadingIndicator />
				</Centered>
			</FullPage>
		);
	}

	if (currentUser.data == null || !roles.includes(currentUser.data.role)) {
		throw new AuthorizationError(t("common.default-authorization-error-message"));
	}

	// eslint-disable-next-line react/jsx-no-useless-fragment
	return <Fragment>{children}</Fragment>;
}
