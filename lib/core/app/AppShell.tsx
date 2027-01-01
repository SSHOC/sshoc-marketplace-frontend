"use client";

import { ErrorBoundary } from "@stefanprobst/next-error-boundary";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import type { Messages } from "next-intl";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect } from "react";

import { reportPageView } from "@/lib/core/analytics/analytics-service";
import { ErrorFallback } from "@/lib/core/app/ErrorFallback";
import { ContextProviders } from "@/lib/core/app/Providers";
import { RootErrorBoundary } from "@/lib/core/error/RootErrorBoundary";
import { PageLayout } from "@/lib/core/layouts/PageLayout";
import { AppRouterProvider } from "@/lib/core/navigation/AppRouterProvider";

interface AppShellProps {
	children: ReactNode;
	messages: Messages;
}

/** Everything `pages/_app.tsx` renders around a page, for the app router. */
export function AppShell(props: Readonly<AppShellProps>): ReactNode {
	const { children, messages } = props;

	const pageProps = { messages };
	const pathname = usePathname();

	useEffect(() => {
		reportPageView();
	}, [pathname]);

	return (
		<ErrorBoundary fallback={<ErrorFallback />}>
			<AppRouterProvider>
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
