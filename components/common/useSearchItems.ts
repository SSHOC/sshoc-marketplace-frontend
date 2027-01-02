import { createUrlSearchParams } from "@acdh-oeaw/lib";

import type { SearchFilters } from "@/components/search/useSearchFilters";
import { useRouter } from "@/lib/core/navigation/useRouter";
import { sanitizeSearchParams } from "@/lib/utils";

export interface UseSearchItemsResult {
	getSearchItemsLink: (query: SearchFilters) => {
		href: string;
		shallow: boolean;
		scroll: boolean;
	};
	searchItems: (query: SearchFilters) => Promise<boolean>;
}

export function useSearchItems(): UseSearchItemsResult {
	const router = useRouter();

	function getSearchItemsLink(query: SearchFilters) {
		/** Filter out empty values to avoid `key=` query parameters. */
		return {
			href: `/search?${createUrlSearchParams(sanitizeSearchParams(query))}`,
			shallow: true,
			scroll: true,
		};
	}

	function searchItems(query: SearchFilters) {
		return router.push(getSearchItemsLink(query).href, undefined, { shallow: true, scroll: true });
	}

	return { getSearchItemsLink, searchItems };
}
