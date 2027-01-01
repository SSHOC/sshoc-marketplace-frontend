import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { useCurrentUser } from "@/data/sshoc/hooks/auth";
import { Providers } from "@/lib/core/app/Providers";
import { tokenStore } from "@/lib/core/auth/AuthProvider";
import { useAuth } from "@/lib/core/auth/useAuth";
import { createQueryClient } from "@/lib/core/query/create-query-client";

const router = vi.hoisted(() => ({
	isReady: true,
	locale: "en",
	pathname: "/",
	query: {},
	asPath: "/",
	push: vi.fn(() => Promise.resolve(true)),
	replace: vi.fn(() => Promise.resolve(true)),
	events: { on: vi.fn(), off: vi.fn() },
}));

vi.mock("next/compat/router", () => ({ useRouter: () => router }));

const fetch = vi.fn<(request: Request) => Promise<Response>>();

beforeEach(() => {
	fetch.mockReset();
	vi.stubGlobal("fetch", fetch);
	const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }));
	tokenStore.set(`Bearer e30.${payload}.signature`);
});

afterEach(() => {
	vi.unstubAllGlobals();
	window.localStorage.clear();
});

function Status() {
	const { session } = useAuth();
	const currentUser = useCurrentUser();

	return (
		<p>
			{session.status} {currentUser.data?.username ?? "anonymous"}
		</p>
	);
}

function setup() {
	const messages = { error: "", mutate: "", success: "" };
	render(
		<Providers
			initialQueryState={undefined}
			messages={{} as never}
			queryClient={createQueryClient({ query: messages, mutation: messages })}
		>
			<Status />
		</Providers>,
	);
}

it("provides the signed-in user", async () => {
	fetch.mockImplementation(async () => Response.json({ username: "ada" }));
	setup();
	await waitFor(() => expect(screen.getByText("signedIn ada")).toBeDefined());
});

it("signs out when the server rejects the stored token", async () => {
	fetch.mockImplementation(async () => Response.json({}, { status: 403 }));
	setup();
	await waitFor(() => expect(fetch).toHaveBeenCalled());
	await waitFor(() => expect(screen.getByText("signedOut anonymous")).toBeDefined());
	expect(tokenStore.get()).toBeNull();
});
