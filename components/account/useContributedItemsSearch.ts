import { createUrlSearchParams } from "@acdh-oeaw/lib";

import type { SearchFilters } from "@/components/account/useContributedItemsSearchFilters";
import { useRouter } from "@/lib/core/navigation/useRouter";
import { sanitizeSearchParams } from "@/lib/utils";

export interface UseContributedItemsSearchResult {
	getSearchContributedItemsLink: (query: SearchFilters) => {
		href: string;
		shallow: boolean;
		scroll: boolean;
	};
	searchContributedItems: (query: SearchFilters) => Promise<boolean>;
}

export function useContributedItemsSearch(): UseContributedItemsSearchResult {
	const router = useRouter();

	function getSearchContributedItemsLink(query: SearchFilters) {
		/** Filter out empty values to avoid `key=` query parameters. */
		return {
			href: `/account/contributed-items?${createUrlSearchParams(sanitizeSearchParams(query))}`,
			shallow: true,
			scroll: true,
		};
	}

	function searchContributedItems(query: SearchFilters) {
		return router.push(getSearchContributedItemsLink(query).href, undefined, {
			shallow: true,
			scroll: true,
		});
	}

	return { getSearchContributedItemsLink, searchContributedItems };
}
