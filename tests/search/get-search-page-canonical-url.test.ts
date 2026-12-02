import { describe, expect, it } from "vitest";

import { getSearchPageCanonicalUrl } from "@/components/search/get-search-page-canonical-url";

function canonical(query: string): string | null {
	const url = getSearchPageCanonicalUrl(new URLSearchParams(query));
	return url == null ? null : String(url);
}

describe("search page canonical url", () => {
	it("indexes a single category listing, dropping the sort order", () => {
		expect(canonical("categories=dataset")).toBe("http://localhost:3000/search?categories=dataset");
		expect(canonical("categories=tool-or-service&order=label")).toBe(
			"http://localhost:3000/search?categories=tool-or-service",
		);
	});

	it("keeps the page of a category listing, but not page 1", () => {
		expect(canonical("categories=workflow&page=3&order=label")).toBe(
			"http://localhost:3000/search?categories=workflow&page=3",
		);
		expect(canonical("categories=workflow&page=1")).toBe(
			"http://localhost:3000/search?categories=workflow",
		);
	});

	it("ignores empty filters and unrelated parameters", () => {
		expect(canonical("categories=publication&q=&utm_source=newsletter")).toBe(
			"http://localhost:3000/search?categories=publication",
		);
	});

	it("does not index other searches", () => {
		expect(canonical("")).toBeNull();
		expect(canonical("order=modified-on")).toBeNull();
		expect(canonical("q=python")).toBeNull();
		expect(canonical("categories=dataset&q=python")).toBeNull();
		expect(canonical("categories=dataset&f.keyword=recommended")).toBeNull();
		expect(canonical("categories=dataset&categories=workflow")).toBeNull();
		expect(canonical("categories=step")).toBeNull();
		expect(canonical("categories=unknown")).toBeNull();
	});
});
