"use client";

import { ErrorBoundary } from "@stefanprobst/next-error-boundary";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import type { Messages } from "next-intl";
import { type ReactNode, useEffect } from "react";

import { reportPageView } from "@/lib/core/analytics/analytics-service";
import { ErrorFallback } from "@/lib/core/app/ErrorFallback";
import { ContextProviders } from "@/lib/core/app/Providers";
import { RootErrorBoundary } from "@/lib/core/error/RootErrorBoundary";
import { PageLayout } from "@/lib/core/layouts/PageLayout";
import { AppRouterProvider } from "@/lib/core/navigation/AppRouterProvider";
import { useRouter } from "@/lib/core/navigation/useRouter";

interface AppShellProps {
	children: ReactNode;
	messages: Messages;
}

/** Everything `pages/_app.tsx` renders around a page, for the app router. */
export function AppShell(props: Readonly<AppShellProps>): ReactNode {
	const { children, messages } = props;

	const pageProps = { messages };

	return (
		<ErrorBoundary fallback={<ErrorFallback />}>
			<AppRouterProvider>
				<PageViews />
				<ContextProviders pageProps={pageProps}>
					<RootErrorBoundary>
						<PageLayout pageProps={pageProps}>{children}</PageLayout>
					</RootErrorBoundary>
					<ReactQueryDevtools />
				</ContextProviders>
			</AppRouterProvider>
		</ErrorBoundary>
	);
}

/**
 * Also registers changes to the query string, e.g. searches, like `reportWebVitals` in
 * `pages/_app.tsx`.
 */
function PageViews(): ReactNode {
	const { events } = useRouter();

	useEffect(() => {
		events.on("routeChangeComplete", reportPageView);

		return () => {
			events.off("routeChangeComplete", reportPageView);
		};
	}, [events]);

	return null;
}
