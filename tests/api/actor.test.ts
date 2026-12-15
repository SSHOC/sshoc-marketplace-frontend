// @vitest-environment node

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
	createActor,
	mergeActors,
	searchActors,
	updateActorRole,
	updateActorSource,
} from "@/data/sshoc/api/actor";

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

describe("actor requests", () => {
	it("omits empty search params when searching actors", async () => {
		await searchActors({ q: "", page: 1, "d.name": "Example", "d.email": "" });
		const { url } = getSentRequest();
		expect(url.pathname).toBe("/api/actor-search");
		expect([...url.searchParams]).toEqual([
			["page", "1"],
			["d.name", "Example"],
		]);
	});

	it("only sends references to affiliations and identifier services", async () => {
		const affiliation = { id: 2, name: "Organisation", affiliations: [], externalIds: [] };
		const identifierService = { code: "ORCID", label: "ORCID", ord: 1 };
		await createActor({
			name: "Example",
			affiliations: [affiliation],
			externalIds: [{ identifierService, identifier: "1" }],
		});
		const { request } = getSentRequest();
		expect(request.method).toBe("POST");
		expect(await request.json()).toEqual({
			name: "Example",
			affiliations: [{ id: 2 }],
			externalIds: [{ identifierService: { code: "ORCID" }, identifier: "1" }],
		});
	});

	it("sends the actors to merge", async () => {
		await mergeActors({ id: 1, with: [2, 3] });
		const { request, url } = getSentRequest();
		expect(request.method).toBe("POST");
		expect(url.pathname).toBe("/api/actors/1/merge");
		expect(url.searchParams.getAll("with")).toEqual(["2", "3"]);
	});

	it.each([
		["roles", "/api/actor-roles/a", updateActorRole],
		["sources", "/api/actor-sources/a", updateActorSource],
	])("updates actor %s", async (_name, pathname, update) => {
		await update({ code: "a" }, { label: "A" });
		const { request, url } = getSentRequest();
		expect(request.method).toBe("PUT");
		expect(url.pathname).toBe(pathname);
		expect(await request.json()).toEqual({ label: "A" });
	});
});
