import type { Config } from "@acdh-oeaw/api-client-sshoc";
import type { UrlInit } from "@stefanprobst/request";
import { createUrl as _createUrl } from "@stefanprobst/request";

import { baseUrl } from "@/config/sshoc.config";
import type { AuthData } from "@/data/sshoc/api/common";

type QueryValue = string | number | boolean | null | undefined;
type QueryParams<T> = { [K in keyof T]: QueryValue | Array<QueryValue> };

export const createUrl = <T extends QueryParams<T>>(
	init: Omit<UrlInit, "baseUrl" | "searchParams"> & { searchParams?: T },
): URL => {
	const searchParams: Record<string, QueryValue | Array<QueryValue>> = {};
	for (const key in init.searchParams) {
		searchParams[key] = init.searchParams[key];
	}
	return _createUrl({ ...init, baseUrl, searchParams });
};

/** Creates the config for requests sent with `@acdh-oeaw/api-client-sshoc`. */
export function createConfig(auth?: AuthData): Config {
	return {
		baseUrl,
		headers: auth?.token != null ? { authorization: auth.token } : {},
		/** The api client aborts requests after 10 seconds by default. */
		timeout: false,
	};
}

// TODO: `useRequest` which adds token from auth context provider,
// to avoid manually adding the token in every single hook.
