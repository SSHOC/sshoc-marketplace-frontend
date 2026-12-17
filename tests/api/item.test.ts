// @vitest-environment node

/** Must be imported before `@/data/sshoc/api/item`, because of circular imports. */
import "@/config/sshoc.config";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
	createItemComment,
	createItemRelation,
	deleteItemComment,
	deleteItemRelation,
	deleteItemRelationKind,
	getItemsBySourceItem,
	getLastItemComments,
	updateItemComment,
	updateItemRelationKind,
	updateItemSource,
} from "@/data/sshoc/api/item";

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

describe("item requests", () => {
	it("encodes source item ids", async () => {
		await getItemsBySourceItem({ sourceId: 1, sourceItemId: "a/b", page: 1 });
		const { url } = getSentRequest();
		expect(url.pathname).toBe("/api/sources/1/items/a%2Fb");
		expect(url.search).toBe("?page=1");
	});

	it("relates two items", async () => {
		const params = { subjectId: "a", objectId: "b", draft: true };
		await createItemRelation(params, { code: "relates-to" });
		const { request, url } = getSentRequest();
		expect(request.method).toBe("POST");
		expect(url.pathname).toBe("/api/items-relations/a/b");
		expect(url.search).toBe("?draft=true");
		expect(await request.json()).toEqual({ code: "relates-to" });
	});

	it("removes the relation between two items, not the kind of relation", async () => {
		await deleteItemRelation({ subjectId: "a", objectId: "b" });
		const { request, url } = getSentRequest();
		expect(request.method).toBe("DELETE");
		expect(url.pathname).toBe("/api/items-relations/a/b");
	});

	it("deletes kinds of relations", async () => {
		await deleteItemRelationKind({ code: "a", force: true });
		const { request, url } = getSentRequest();
		expect(request.method).toBe("DELETE");
		expect(url.pathname).toBe("/api/items-relations/a");
		expect(url.search).toBe("?force=true");
	});

	it.each([
		["kinds of relations", "/api/items-relations/a", updateItemRelationKind],
		["item sources", "/api/item-sources/a", updateItemSource],
	])("updates %s", async (_name, pathname, update) => {
		await update({ code: "a" }, { label: "A" });
		const { request, url } = getSentRequest();
		expect(request.method).toBe("PUT");
		expect(url.pathname).toBe(pathname);
		expect(await request.json()).toEqual({ code: "a", label: "A" });
	});

	it("addresses comments by item id and comment id", async () => {
		await createItemComment({ itemId: "a" }, { body: "Text" });
		await updateItemComment({ itemId: "a", id: 1 }, { body: "Text" });
		await deleteItemComment({ itemId: "a", id: 1 });
		await getLastItemComments({ itemId: "a" });
		const sent = fetch.mock.calls.map(([request]) => {
			return [request.method, new URL(request.url).pathname];
		});
		expect(sent).toEqual([
			["POST", "/api/items/a/comments"],
			["PUT", "/api/items/a/comments/1"],
			["DELETE", "/api/items/a/comments/1"],
			["GET", "/api/items/a/last-comments"],
		]);
	});
});
