import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { Providers } from "@/lib/core/app/Providers";
import { tokenStore } from "@/lib/core/auth/AuthProvider";
import { ProtectedPage } from "@/lib/core/auth/ProtectedPage";
import { useAuth } from "@/lib/core/auth/useAuth";
import { RootErrorBoundary } from "@/lib/core/error/RootErrorBoundary";
import { createQueryClient } from "@/lib/core/query/create-query-client";
import common from "@/messages/en/common.json";

const router = vi.hoisted(() => ({
	isReady: true,
	locale: "en",
	pathname: "/account",
	query: {},
	asPath: "/account",
	push: vi.fn(() => Promise.resolve(true)),
	replace: vi.fn(() => Promise.resolve(true)),
	events: { on: vi.fn(), off: vi.fn() },
}));

vi.mock("next/compat/router", () => ({ useRouter: () => router }));

const fetch = vi.fn<(request: Request) => Promise<Response>>();

beforeEach(() => {
	router.replace.mockClear();
	fetch.mockReset();
	vi.stubGlobal("fetch", fetch);
});

afterEach(() => {
	vi.unstubAllGlobals();
	window.localStorage.clear();
});

function signInAs(role: string) {
	const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }));
	tokenStore.set(`Bearer e30.${payload}.signature`);
	fetch.mockImplementation(async () => Response.json({ username: "ada", role }));
}

function Content() {
	const { signOut } = useAuth();

	return <button onClick={signOut}>Protected</button>;
}

function setup() {
	const messages = { error: "", mutate: "", success: "" };
	render(
		<Providers
			initialQueryState={undefined}
			messages={{ common } as never}
			queryClient={createQueryClient({ query: messages, mutation: messages })}
		>
			<RootErrorBoundary>
				<ProtectedPage roles={["administrator", "moderator"]}>
					<Content />
				</ProtectedPage>
			</RootErrorBoundary>
		</Providers>,
	);
}

it("renders the page for users with a matching role", async () => {
	signInAs("moderator");
	setup();
	expect(screen.queryByText("Protected")).toBeNull();
	expect(await screen.findByText("Protected")).toBeDefined();
	expect(router.replace).not.toHaveBeenCalled();
});

it("shows an error to users without a matching role", async () => {
	vi.spyOn(console, "error").mockImplementation(() => {});
	signInAs("contributor");
	setup();
	expect(
		await screen.findByText(common["default-authorization-error-message"], { exact: false }),
	).toBeDefined();
	expect(screen.queryByText("Protected")).toBeNull();
});

it("redirects to the home page when not signed in", async () => {
	setup();
	await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/"));
	expect(screen.queryByText("Protected")).toBeNull();
});

it("redirects to the home page after signing out", async () => {
	signInAs("moderator");
	setup();
	(await screen.findByText("Protected")).click();
	await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/"));
	expect(screen.queryByText("Protected")).toBeNull();
	expect(
		screen.queryByText(common["default-authorization-error-message"], { exact: false }),
	).toBeNull();
});
