import { createUrlSearchParams } from "@acdh-oeaw/lib";

import type { SearchFilters } from "@/components/account/useDraftItemsSearchFilters";
import { useRouter } from "@/lib/core/navigation/useRouter";
import { sanitizeSearchParams } from "@/lib/utils";

export interface UseDraftItemsSearchResult {
	getSearchDraftItemsLink: (query: SearchFilters) => {
		href: string;
		shallow: boolean;
		scroll: boolean;
	};
	searchDraftItems: (query: SearchFilters) => Promise<boolean>;
}

export function useDraftItemsSearch(): UseDraftItemsSearchResult {
	const router = useRouter();

	function getSearchDraftItemsLink(query: SearchFilters) {
		/** Filter out empty values to avoid `key=` query parameters. */
		return {
			href: `/account/draft-items?${createUrlSearchParams(sanitizeSearchParams(query))}`,
			shallow: true,
			scroll: true,
		};
	}

	function searchDraftItems(query: SearchFilters) {
		return router.push(getSearchDraftItemsLink(query).href, undefined, {
			shallow: true,
			scroll: true,
		});
	}

	return { getSearchDraftItemsLink, searchDraftItems };
}
