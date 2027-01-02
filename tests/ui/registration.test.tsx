import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { Providers } from "@/lib/core/app/Providers";
import { useAuth } from "@/lib/core/auth/useAuth";
import { createQueryClient } from "@/lib/core/query/create-query-client";

const router = vi.hoisted(() => ({
	isReady: true,
	locale: "en",
	pathname: "/auth/sign-up",
	query: {},
	asPath: "/auth/sign-up",
	push: vi.fn(() => Promise.resolve(true)),
	replace: vi.fn(() => Promise.resolve(true)),
	events: { on: vi.fn(), off: vi.fn() },
}));

vi.mock("next/compat/router", () => ({ useRouter: () => router }));

beforeEach(() => {
	const response = { id: 1, displayName: "Ada", email: "ada@example.com" };
	vi.stubGlobal("fetch", async () =>
		Response.json(response, { headers: { authorization: "Bearer registration" } }),
	);
	window.history.replaceState(null, "", "/auth/sign-up?__auth__=__sign-up__#id-token");
});

afterEach(() => {
	vi.unstubAllGlobals();
	window.history.replaceState(null, "", "/");
	router.pathname = "/auth/sign-up";
});

function Status() {
	const { session } = useAuth();

	return <p>{session.status}</p>;
}

it("cancels the registration when leaving the sign-up page", async () => {
	const messages = { error: "", mutate: "", success: "" };
	const queryClient = createQueryClient({ query: messages, mutation: messages });
	function App() {
		return (
			<Providers initialQueryState={undefined} messages={{} as never} queryClient={queryClient}>
				<Status />
			</Providers>
		);
	}

	const { rerender } = render(<App />);
	expect(await screen.findByText("awaitingRegistrationFormData")).toBeDefined();

	router.pathname = "/privacy-policy";
	rerender(<App />);
	expect(await screen.findByText("signedOut")).toBeDefined();
});
