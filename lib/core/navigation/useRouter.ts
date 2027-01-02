import { useRouter as usePagesRouter } from "next/compat/router";
import type { NextRouter } from "next/router";
import { createContext, useContext } from "react";

/** The parts of the pages router which are used by components shared with the app router. */
export type Router = Pick<NextRouter, "asPath" | "events" | "isReady" | "pathname"> & {
	push: (
		url: string,
		as?: undefined,
		options?: { scroll?: boolean; shallow?: boolean },
	) => Promise<boolean>;
	replace: (url: string) => Promise<boolean>;
};

/** Only provided in the app router, see `AppRouterProvider`. */
export const AppRouterContext = createContext<Router | null>(null);

/**
 * Item pages use the pages router, except for datasets, which use the app router, like all other
 * pages. Components which are used on both, e.g. in the page header, must use this hook instead of
 * the one from `next/router`.
 */
export function useRouter(): Router {
	const pagesRouter = usePagesRouter();
	const appRouter = useContext(AppRouterContext);
	const router = appRouter ?? pagesRouter;

	if (router == null) {
		throw new Error("`useRouter` must be used within a Next.js app.");
	}

	return router;
}
