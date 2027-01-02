import { createUrlSearchParams } from "@acdh-oeaw/lib";

import type { SearchFilters } from "@/components/account/useModerateItemsSearchFilters";
import { useRouter } from "@/lib/core/navigation/useRouter";
import { sanitizeSearchParams } from "@/lib/utils";

export interface UseModerateItemsSearchResult {
	getSearchModerateItemsLink: (query: SearchFilters) => {
		href: string;
		shallow: boolean;
		scroll: boolean;
	};
	searchModerateItems: (query: SearchFilters) => Promise<boolean>;
}

export function useModerateItemsSearch(): UseModerateItemsSearchResult {
	const router = useRouter();

	function getSearchModerateItemsLink(query: SearchFilters) {
		/** Filter out empty values to avoid `key=` query parameters. */
		return {
			href: `/account/moderate-items?${createUrlSearchParams(sanitizeSearchParams(query))}`,
			shallow: true,
			scroll: true,
		};
	}

	function searchModerateItems(query: SearchFilters) {
		return router.push(getSearchModerateItemsLink(query).href, undefined, {
			shallow: true,
			scroll: true,
		});
	}

	return { getSearchModerateItemsLink, searchModerateItems };
}
