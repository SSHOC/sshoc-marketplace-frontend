"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type ReactNode, useEffect, useMemo, useState, useSyncExternalStore } from "react";

import { subscribeToRevalidation } from "@/lib/core/app/revalidate";
import { AppRouterContext, type Router } from "@/lib/core/navigation/useRouter";

interface AppRouterProviderProps {
	children: ReactNode;
}

/**
 * Query params are not known when prerendering, and reading them there would exclude everything
 * below the closest suspense boundary from the html.
 */
const useClientSearchParams = typeof window === "undefined" ? () => null : useSearchParams;

/** Provides the app router with the interface of the pages router, for components used with both. */
export function AppRouterProvider(props: Readonly<AppRouterProviderProps>): ReactNode {
	const { children } = props;

	const router = useRouter();
	const pathname = usePathname() ?? "/";
	const search = String(useClientSearchParams() ?? "");
	/**
	 * Like in the pages router, query params are only provided after hydration. Afterwards, they
	 * always match the current page, so a page never renders with those of the previous one.
	 */
	const isReady = useIsHydrated();
	const [events] = useState(createEvents);

	useEffect(() => {
		events.emit("routeChangeComplete", pathname);
	}, [events, pathname, search]);

	/** Pages visited before are also kept in the browser, including their metadata. */
	useEffect(() => {
		return subscribeToRevalidation(() => {
			router.refresh();
		});
	}, [router]);

	const value = useMemo((): Router => {
		return {
			asPath: isReady && search !== "" ? `${pathname}?${search}` : pathname,
			events,
			isReady,
			pathname,
			push(url, _as, options) {
				router.push(url, { scroll: options?.scroll ?? true });

				return Promise.resolve(true);
			},
			replace(url) {
				router.replace(url);

				return Promise.resolve(true);
			},
		};
	}, [events, isReady, pathname, router, search]);

	return <AppRouterContext.Provider value={value}>{children}</AppRouterContext.Provider>;
}

function subscribe() {
	return () => {};
}

function useIsHydrated(): boolean {
	return useSyncExternalStore(
		subscribe,
		() => true,
		() => false,
	);
}

function createEvents(): Router["events"] {
	const handlers = new Map<string, Set<(...args: Array<any>) => void>>();

	return {
		on(type, handler) {
			handlers.set(type, (handlers.get(type) ?? new Set()).add(handler));
		},
		off(type, handler) {
			handlers.get(type)?.delete(handler);
		},
		emit(type, ...args) {
			handlers.get(type)?.forEach((handler) => {
				handler(...args);
			});
		},
	};
}
