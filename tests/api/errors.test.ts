import {
	AbortError,
	getSource,
	HttpError,
	NetworkError,
	TimeoutError,
} from "@acdh-oeaw/api-client-sshoc";
import { describe, expect, it, vi } from "vitest";

import { createUrl, request } from "@/data/sshoc/lib/client";
import { getApiErrorMessage } from "@/data/sshoc/utils/get-api-error-message";
import { getErrorMessage } from "@/data/sshoc/utils/get-error-message";
import { isNotFoundError } from "@/data/sshoc/utils/isNotFoundError";
import { createQueryClient } from "@/lib/core/query/create-query-client";

const baseUrl = "http://localhost:8080";

function getRejection(promise: Promise<unknown>): Promise<unknown> {
	return promise.then(
		() => {
			throw new Error("Expected request to fail.");
		},
		(error: unknown) => error,
	);
}

/** Errors are thrown by different `HttpError` classes while migrating to the api client. */
const clients = {
	"handwritten client": (fetch: typeof globalThis.fetch) =>
		getRejection(request(createUrl({ pathname: "/api/sources/1" }), { fetch })),
	"api client": (fetch: typeof globalThis.fetch) =>
		getRejection(getSource({ baseUrl, fetch }, { id: 1 })),
};

function respondWith(status: number, statusText: string, body: unknown = {}) {
	return vi.fn(async () => Response.json(body, { status, statusText }));
}

describe.each(Object.entries(clients))("errors thrown by %s", (_name, getError) => {
	it("are recognized as http errors", async () => {
		const error = await getError(respondWith(404, "Not Found"));
		expect(HttpError.is(error)).toBe(true);
		expect(isNotFoundError(error)).toBe(true);
		expect(isNotFoundError(await getError(respondWith(400, "Bad Request")))).toBe(false);
	});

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

/** In the vitest `jsdom` environment, `new DOMException() instanceof Error` is `false`. */
it.each([
	["abort", AbortError, null, Object.assign(new Error("Aborted"), { name: "AbortError" })],
	["network", NetworkError, "Could not reach the server.", new TypeError("Failed to fetch")],
	[
		"timeout",
		TimeoutError,
		"The request timed out.",
		Object.assign(new Error("Timed out"), { name: "TimeoutError" }),
	],
])("does not expose the request url for %s errors", async (_name, ErrorClass, message, cause) => {
	const error = await clients["api client"](vi.fn(() => Promise.reject(cause)));
	expect(ErrorClass.is(error)).toBe(true);
	expect(getErrorMessage(error)).toBe(message);
});
