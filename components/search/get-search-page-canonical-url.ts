import type { ItemCategory } from "@/data/sshoc/api/item";
import { createSiteUrl } from "@/lib/utils/create-site-url";
import { toPositiveInteger } from "@/lib/utils/to-positive-integer";

const filterParams = ["q", "f.activity", "f.keyword", "f.language", "f.source"];

/**
 * Not imported from `@/data/sshoc/api/item`, which cannot be loaded on its own (circular
 * imports via `@/config/sshoc.config`), as it would be from `proxy.ts`.
 */
const itemCategories: ReadonlyArray<string> = [
	"dataset",
	"publication",
	"tool-or-service",
	"training-material",
	"workflow",
] satisfies Array<ItemCategory>;

/**
 * The search page doubles as the listing of all items in one category, which the main
 * navigation and item breadcrumbs link to. Only those listings should be indexed: their
 * canonical url keeps the category and page, and drops the sort order. Any other search
 * (free text, facets, several or no categories) returns `null` and should not be indexed.
 */
export function getSearchPageCanonicalUrl(searchParams: URLSearchParams): URL | null {
	const hasFilters = filterParams.some((param) => {
		return searchParams.getAll(param).some((value) => value.trim() !== "");
	});
	if (hasFilters) return null;

	const categories = searchParams.getAll("categories");
	if (categories.length !== 1) return null;
	const category = categories[0]!;
	if (!itemCategories.includes(category)) return null;

	const page = toPositiveInteger(searchParams.get("page")) ?? 1;

	return createSiteUrl({
		pathname: "/search",
		searchParams: page > 1 ? { categories: [category], page } : { categories: [category] },
	});
}
