import { createUrlSearchParams } from "@acdh-oeaw/lib";

import type { SearchFilters } from "@/components/account/useSourceSearchFilters";
import { useRouter } from "@/lib/core/navigation/useRouter";
import { sanitizeSearchParams } from "@/lib/utils";

export interface UseSourceSearchResult {
	getSearchSourcesLink: (query: SearchFilters) => {
		href: string;
		shallow: boolean;
		scroll: boolean;
	};
	searchSources: (query: SearchFilters) => Promise<boolean>;
}

export function useSourceSearch(): UseSourceSearchResult {
	const router = useRouter();

	function getSearchSourcesLink(query: SearchFilters) {
		/** Filter out empty values to avoid `key=` query parameters. */
		return {
			href: `/account/sources?${createUrlSearchParams(sanitizeSearchParams(query))}`,
			shallow: true,
			scroll: true,
		};
	}

	function searchSources(query: SearchFilters) {
		return router.push(getSearchSourcesLink(query).href, undefined, {
			shallow: true,
			scroll: true,
		});
	}

	return { getSearchSourcesLink, searchSources };
}
