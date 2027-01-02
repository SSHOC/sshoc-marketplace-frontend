import { createUrlSearchParams } from "@acdh-oeaw/lib";

import type { SearchFilters } from "@/components/account/useActorSearchFilters";
import { useRouter } from "@/lib/core/navigation/useRouter";
import { sanitizeSearchParams } from "@/lib/utils";

export interface UseActorSearchResult {
	getSearchActorsLink: (query: SearchFilters) => {
		href: string;
		shallow: boolean;
		scroll: boolean;
	};
	searchActors: (query: SearchFilters) => Promise<boolean>;
}

export function useActorSearch(): UseActorSearchResult {
	const router = useRouter();

	function getSearchActorsLink(query: SearchFilters) {
		/** Filter out empty values to avoid `key=` query parameters. */
		return {
			href: `/account/actors?${createUrlSearchParams(sanitizeSearchParams(query))}`,
			shallow: true,
			scroll: true,
		};
	}

	function searchActors(query: SearchFilters) {
		return router.push(getSearchActorsLink(query).href, undefined, { shallow: true, scroll: true });
	}

	return { getSearchActorsLink, searchActors };
}
