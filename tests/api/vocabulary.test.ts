// @vitest-environment node

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
	createConcept,
	createVocabulary,
	mergeConcepts,
	searchConcepts,
	updateConcept,
} from "@/data/sshoc/api/vocabulary";

const fetch = vi.fn(async (_request: Request) => Response.json({}));

function getSentRequest() {
	const request = fetch.mock.calls[0]![0];
	return { request, url: new URL(request.url) };
}

beforeEach(() => {
	fetch.mockClear();
	vi.stubGlobal("fetch", fetch);
});

afterEach(() => vi.unstubAllGlobals());

describe("vocabulary requests", () => {
	it("omits empty search params when searching concepts", async () => {
		await searchConcepts({ q: "", page: 1, types: ["keyword", "language"], "f.candidate": [] });
		const { url } = getSentRequest();
		expect(url.pathname).toBe("/api/concept-search");
		expect(url.searchParams.has("q")).toBe(false);
		expect(url.searchParams.has("f.candidate")).toBe(false);
		expect(url.searchParams.getAll("types")).toEqual(["keyword", "language"]);
	});

	it("sends the concepts to merge", async () => {
		await mergeConcepts({ vocabularyCode: "keywords", code: "a", with: ["b", "c"] });
		const { request, url } = getSentRequest();
		expect(request.method).toBe("POST");
		expect(url.pathname).toBe("/api/vocabularies/keywords/concepts/a/merge");
		expect(url.searchParams.getAll("with")).toEqual(["b", "c"]);
	});

	it("creates concept candidates", async () => {
		const data = { code: "newConcept", label: "New concept" };
		await createConcept({ vocabularyCode: "keywords", candidate: true }, data);
		const { request, url } = getSentRequest();
		expect(url.pathname).toBe("/api/vocabularies/keywords/concepts");
		expect(url.search).toBe("?candidate=true");
		expect(await request.json()).toEqual(data);
	});

	it("includes the concept code when updating concepts", async () => {
		await updateConcept({ vocabularyCode: "keywords", code: "a" }, { label: "A" });
		const { request } = getSentRequest();
		expect(request.method).toBe("PUT");
		expect(await request.json()).toEqual({ code: "a", label: "A" });
	});

	it("uploads vocabularies with the code as file name", async () => {
		await createVocabulary({ code: "keywords", closed: true }, new Blob(["ttl"]));
		const { request, url } = getSentRequest();
		expect(url.search).toBe("?closed=true");
		expect(request.headers.get("content-type")).toMatch(/^multipart\/form-data/);
		expect(await request.text()).toContain('filename="keywords.ttl"');
	});
});
