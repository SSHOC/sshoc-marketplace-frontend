"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type ReactNode, Suspense, useEffect, useMemo, useState } from "react";

import { AppRouterContext, type Router } from "@/lib/core/navigation/useRouter";

interface AppRouterProviderProps {
	children: ReactNode;
}

/** Provides the app router with the interface of the pages router, for components used with both. */
export function AppRouterProvider(props: Readonly<AppRouterProviderProps>): ReactNode {
	const { children } = props;

	const router = useRouter();
	const pathname = usePathname() ?? "/";
	/** Like in the pages router, query params are only known after hydration. */
	const [search, setSearch] = useState<string | null>(null);
	const [events] = useState(createEvents);

	useEffect(() => {
		events.emit("routeChangeComplete", pathname);
	}, [events, pathname]);

	const value = useMemo((): Router => {
		return {
			asPath: search != null && search !== "" ? `${pathname}?${search}` : pathname,
			events,
			isReady: search != null,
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
	}, [events, pathname, router, search]);

	return (
		<AppRouterContext.Provider value={value}>
			{/* Reading query params in a separate component keeps everything else prerendered. */}
			<Suspense fallback={null}>
				<SearchParamsObserver onChange={setSearch} />
			</Suspense>
			{children}
		</AppRouterContext.Provider>
	);
}

interface SearchParamsObserverProps {
	onChange: (search: string) => void;
}

function SearchParamsObserver(props: Readonly<SearchParamsObserverProps>): ReactNode {
	const { onChange } = props;

	const search = String(useSearchParams());

	useEffect(() => {
		onChange(search);
	}, [onChange, search]);

	return null;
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
