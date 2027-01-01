import { HttpError } from "@acdh-oeaw/api-client-sshoc";
import { useError } from "@stefanprobst/next-error-boundary";
import { useTranslations } from "next-intl";
import { type ReactNode, useEffect } from "react";

import { SignInForm } from "@/components/auth/SignInForm";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { getErrorMessage } from "@/data/sshoc/utils/get-error-message";
import { AuthorizationError } from "@/lib/core/error/AuthorizationError";
import { useRouter } from "@/lib/core/navigation/useRouter";
import { FullPage } from "@/lib/core/ui/FullPage/FullPage";

export function RootErrorFallback(): ReactNode {
	const router = useRouter();
	const { error, onReset } = useError();
	const t = useTranslations();

	/**
	 * TODO:
	 * consider either adding a `resetOnRouteChange` prop to the error boundary itself,
	 * or make `useError` accept an optional argument, which sets up this effect internally.
	 * the strategy of using a `key` on the error boundary sucks for the root error boundary
	 * because it wraps the page layout, and therefore will always *remount* (not only
	 * rerender) the page on every route change.
	 */
	useEffect(() => {
		router.events.on("routeChangeComplete", onReset);

		return () => {
			router.events.off("routeChangeComplete", onReset);
		};
	}, [router.events, onReset]);

	if (HttpError.is(error) && error.response.status === 401) {
		return <SignInForm />;
	}

	if (
		error instanceof AuthorizationError ||
		(HttpError.is(error) && error.response.status === 403)
	) {
		return (
			<FullPage>
				<ErrorMessage
					statusCode={HttpError.is(error) ? error.response.status : undefined}
					message={t("common.default-authorization-error-message")}
				/>
			</FullPage>
		);
	}

	return (
		<FullPage>
			<ErrorMessage
				statusCode={HttpError.is(error) ? error.response.status : undefined}
				message={getErrorMessage(error) ?? undefined}
				onRetry={onReset}
			/>
		</FullPage>
	);
}
