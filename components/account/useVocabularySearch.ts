import { createUrlSearchParams } from "@acdh-oeaw/lib";

import type { SearchFilters } from "@/components/account/useVocabularySearchFilters";
import { useRouter } from "@/lib/core/navigation/useRouter";
import { sanitizeSearchParams } from "@/lib/utils";

export interface UseVocabularySearchResult {
	getSearchVocabulariesLink: (query: SearchFilters) => {
		href: string;
		shallow: boolean;
		scroll: boolean;
	};
	searchVocabularies: (query: SearchFilters) => Promise<boolean>;
}

export function useVocabularySearch(): UseVocabularySearchResult {
	const router = useRouter();

	function getSearchVocabulariesLink(query: SearchFilters) {
		/** Filter out empty values to avoid `key=` query parameters. */
		return {
			href: `/account/vocabularies?${createUrlSearchParams(sanitizeSearchParams(query))}`,
			shallow: true,
			scroll: true,
		};
	}

	function searchVocabularies(query: SearchFilters) {
		return router.push(getSearchVocabulariesLink(query).href, undefined, {
			shallow: true,
			scroll: true,
		});
	}

	return { getSearchVocabulariesLink, searchVocabularies };
}
