// @vitest-environment node

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
	deleteMediaSource,
	importMedia,
	updateMediaSource,
	uploadMedia,
	uploadMediaChunk,
} from "@/data/sshoc/api/media";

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

describe("media requests", () => {
	it("uploads files with name and type", async () => {
		await uploadMedia(new File(["content"], "image.png", { type: "image/png" }));
		const { request } = getSentRequest();
		const file = (await request.formData()).get("file") as File;
		expect(file.name).toBe("image.png");
		expect(file.type).toBe("image/png");
		expect(await file.text()).toBe("content");
	});

	it("uploads chunks", async () => {
		await uploadMediaChunk({ no: 0, filename: "image.png" }, new Blob(["content"]));
		const { request, url } = getSentRequest();
		expect(url.search).toBe("?no=0");
		expect(((await request.formData()).get("chunk") as File).name).toBe("image.png");
	});

	it("rejects when the url to import cannot be reached", async () => {
		fetch.mockResolvedValueOnce(new Response(null, { status: 204 }));
		await expect(importMedia({ sourceUrl: "https://example.test/a.png" })).rejects.toThrow(
			"Could not import media from url.",
		);
	});

	it("includes the code when updating media sources", async () => {
		const data = { serviceUrl: "https://example.test/", mediaCategory: "embed" } as const;
		await updateMediaSource({ code: "a" }, data);
		const { request } = getSentRequest();
		expect(request.method).toBe("PUT");
		expect(await request.json()).toEqual({ ...data, code: "a" });
	});

	it("deletes media sources", async () => {
		await deleteMediaSource({ code: "a" });
		const { request, url } = getSentRequest();
		expect(request.method).toBe("DELETE");
		expect(url.pathname).toBe("/api/media-sources/a");
	});
});
