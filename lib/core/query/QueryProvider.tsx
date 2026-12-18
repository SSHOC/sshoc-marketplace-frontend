import type { DehydratedState, QueryClient } from "@tanstack/react-query";
import { HydrationBoundary, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

export type { DehydratedState } from "@tanstack/react-query";

interface QueryProviderProps {
	children?: ReactNode;
	client: QueryClient;
	state: DehydratedState | undefined;
}

export function QueryProvider(props: QueryProviderProps): ReactNode {
	const { client, state } = props;

	return (
		<QueryClientProvider client={client}>
			<HydrationBoundary state={state}>{props.children}</HydrationBoundary>
		</QueryClientProvider>
	);
}
