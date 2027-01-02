import { createUrlSearchParams } from "@acdh-oeaw/lib";

import type { SearchFilters } from "@/components/account/useUserSearchFilters";
import { useRouter } from "@/lib/core/navigation/useRouter";
import { sanitizeSearchParams } from "@/lib/utils";

export interface UseUserSearchResult {
	getSearchUsersLink: (query: SearchFilters) => {
		href: string;
		shallow: boolean;
		scroll: boolean;
	};
	searchUsers: (query: SearchFilters) => Promise<boolean>;
}

export function useUserSearch(): UseUserSearchResult {
	const router = useRouter();

	function getSearchUsersLink(query: SearchFilters) {
		/** Filter out empty values to avoid `key=` query parameters. */
		return {
			href: `/account/users?${createUrlSearchParams(sanitizeSearchParams(query))}`,
			shallow: true,
			scroll: true,
		};
	}

	function searchUsers(query: SearchFilters) {
		return router.push(getSearchUsersLink(query).href, undefined, { shallow: true, scroll: true });
	}

	return { getSearchUsersLink, searchUsers };
}
