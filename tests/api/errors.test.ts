import { getSource } from "@acdh-oeaw/api-client-sshoc";
import { createUrl, request } from "@acdh-oeaw/lib";
import { describe, expect, it, vi } from "vitest";

import { baseUrl } from "@/config/sshoc.config";
import { getApiErrorMessage } from "@/data/sshoc/utils/get-api-error-message";
import { getErrorMessage } from "@/data/sshoc/utils/get-error-message";
import { createQueryClient } from "@/lib/core/query/create-query-client";

function getRejection(promise: Promise<unknown>): Promise<unknown> {
	return promise.then(
		() => {
			throw new Error("Expected request to fail.");
		},
		(error: unknown) => error,
	);
}

/** The contact form uses `request` from `@acdh-oeaw/lib` directly, which returns errors instead of throwing. */
const clients = {
	"@acdh-oeaw/lib": async (fetch: typeof globalThis.fetch) => {
		const url = createUrl({ baseUrl, pathname: "/api/sources/1" });
		const { error } = await request(url, { fetch, responseType: "void" });
		return error;
	},
	"api client": (fetch: typeof globalThis.fetch) =>
		getRejection(getSource({ baseUrl, fetch }, { id: 1 })),
};

function respondWith(status: number, statusText: string, body: unknown = {}) {
	return vi.fn(async () => Response.json(body, { status, statusText }));
}

describe.each(Object.entries(clients))("errors thrown by %s", (_name, getError) => {
	it("only reach the error boundary for server and authentication errors", async () => {
		const messages = { error: "", mutate: "", success: "" };
		const { queries, mutations } = createQueryClient({
			query: messages,
			mutation: messages,
		}).getDefaultOptions();

		for (const [status, expected] of [
			[400, false],
			[404, false],
			[401, true],
			[403, true],
			[500, true],
		] as const) {
			const error = await getError(respondWith(status, "Error"));
			for (const options of [queries, mutations]) {
				const useErrorBoundary = options?.useErrorBoundary as (error: unknown) => boolean;
				expect(useErrorBoundary(error)).toBe(expected);
			}
		}
	});

	it("do not expose the request url in messages", async () => {
		expect(getErrorMessage(await getError(respondWith(400, "Bad Request")))).toBe("Bad Request");
		expect(getErrorMessage(await getError(respondWith(400, "")))).toBeNull();
	});

	it("provide the message from the response body", async () => {
		const body = { errors: [{ message: "Label is required" }] };
		const error = await getError(respondWith(400, "Bad Request", body));
		expect(await getApiErrorMessage(error)).toBe("Label is required");
	});
});

it("does not expose the request url for network errors", async () => {
	const error = await clients["api client"](
		vi.fn(() => Promise.reject(new TypeError("Failed to fetch"))),
	);
	expect(getErrorMessage(error)).toBe("Could not reach the server.");
});
