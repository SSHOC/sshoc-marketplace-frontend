import { getSource } from "@acdh-oeaw/api-client-sshoc";
import { afterEach, describe, expect, it, vi } from "vitest";

import { baseUrl } from "@/config/sshoc.config";
import { createConfig, createUrl } from "@/data/sshoc/lib/client";

afterEach(() => vi.unstubAllGlobals());

describe("SSHOC request boundary", () => {
	it("serializes typed parameter interfaces without losing repeated values, zero or false", () => {
		interface Params {
			persistentId: string;
			page: number;
			approved: boolean;
			categories: string[];
			optional?: string;
		}
		const params: Params = {
			persistentId: "example",
			page: 0,
			approved: false,
			categories: ["dataset", "workflow"],
		};
		const url = createUrl({ pathname: "/api/item-search", searchParams: params });
		expect(url.searchParams.get("persistentId")).toBe("example");
		expect(url.searchParams.get("page")).toBe("0");
		expect(url.searchParams.get("approved")).toBe("false");
		expect(url.searchParams.getAll("categories")).toEqual(["dataset", "workflow"]);
		expect(url.searchParams.has("optional")).toBe(false);
	});
});

describe("api client config", () => {
	it.each([
		["sends the authorization header when signed in", "Bearer test-only-token"],
		["does not send an authorization header when signed out", null],
	])("%s", async (_name, token) => {
		const fetch = vi.fn(async (_request: Request) => Response.json({}));
		vi.stubGlobal("fetch", fetch);
		await getSource(createConfig({ token }), { id: 1 });
		const sent = fetch.mock.calls[0]![0];
		expect(sent.url).toBe(String(new URL("/api/sources/1", baseUrl)));
		expect(sent.headers.get("authorization")).toBe(token);
	});
});
