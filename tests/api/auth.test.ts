// @vitest-environment node

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getCurrentUser, signInUser, signUpUser, validateOAuthToken } from "@/data/sshoc/api/auth";

const token = "Bearer test-only-token";
const registrationData = { id: 1, displayName: "Example", email: "user@example.test" };

const fetch = vi.fn<(request: Request) => Promise<Response>>();

function getSentRequest() {
	const request = fetch.mock.calls[0]![0];
	return { request, url: new URL(request.url) };
}

beforeEach(() => {
	fetch.mockReset();
	vi.stubGlobal("fetch", fetch);
});

afterEach(() => vi.unstubAllGlobals());

describe("auth requests", () => {
	it("returns the token from the response header when signing in", async () => {
		fetch.mockResolvedValue(new Response(null, { headers: { authorization: token } }));
		const data = { username: "user", password: "test-only-password" };
		expect(await signInUser(data)).toEqual({ token });
		const { request, url } = getSentRequest();
		expect(request.method).toBe("POST");
		expect(url.pathname).toBe("/api/auth/sign-in");
		expect(await request.json()).toEqual(data);
	});

	it("rejects when the sign-in response has no token", async () => {
		fetch.mockResolvedValue(new Response(null));
		await expect(signInUser({ username: "user", password: "test" })).rejects.toThrow();
	});

	it("sends the token when fetching the current user", async () => {
		fetch.mockResolvedValue(Response.json({ id: 1 }));
		expect(await getCurrentUser({ token })).toEqual({ id: 1 });
		expect(getSentRequest().request.headers.get("authorization")).toBe(token);
	});

	it("exchanges the id token for an access token", async () => {
		fetch.mockResolvedValue(new Response(null, { headers: { authorization: token } }));
		const result = await validateOAuthToken({ token: "id-token", registration: false });
		expect(result).toEqual({ token, registration: false });
		expect(await getSentRequest().request.json()).toEqual({
			token: "id-token",
			registration: false,
		});
	});

	it("exchanges the id token for registration data", async () => {
		fetch.mockResolvedValue(Response.json(registrationData, { headers: { authorization: token } }));
		const result = await validateOAuthToken({ token: "id-token", registration: true });
		expect(result).toEqual({ ...registrationData, token, registration: true });
		expect(await getSentRequest().request.json()).toEqual({
			token: "id-token",
			registration: true,
		});
	});

	it("only sends the token as header when signing up", async () => {
		fetch.mockResolvedValue(Response.json({ id: 1 }));
		const data = { ...registrationData, acceptedRegulations: true };
		/** The sign-up form includes all fields of the registration response. */
		const formValues = { ...data, registration: true };
		expect(await signUpUser({ ...formValues, token })).toEqual({ id: 1, token });
		const { request } = getSentRequest();
		expect(request.headers.get("authorization")).toBe(token);
		expect(await request.json()).toEqual(data);
	});
});
