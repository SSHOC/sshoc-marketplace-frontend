import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { Component, type ReactNode } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { useSubmitMediaUploadForm } from "@/components/item-form/useSubmitMediaUploadForm";
import authenticated from "@/messages/en/authenticated.json";

vi.mock("@/data/sshoc/lib/useSession", () => ({ useSession: () => ({ token: null }) }));

const fetch = vi.fn<(request: Request) => Promise<Response>>();

beforeEach(() => {
	fetch.mockReset();
	vi.stubGlobal("fetch", fetch);
});

afterEach(() => vi.unstubAllGlobals());

class ErrorBoundary extends Component<{ children: ReactNode; onError: (error: unknown) => void }> {
	override state = { hasError: false };

	static getDerivedStateFromError() {
		return { hasError: true };
	}

	override componentDidCatch(error: unknown) {
		this.props.onError(error);
	}

	override render() {
		return this.state.hasError ? null : this.props.children;
	}
}

function setup() {
	const queryClient = new QueryClient({
		defaultOptions: { mutations: { throwOnError: true } },
	});
	const onError = vi.fn();
	const onSuccess = vi.fn();
	const { result } = renderHook(() => useSubmitMediaUploadForm({ onClose() {}, onSuccess }), {
		wrapper({ children }: { children: ReactNode }) {
			return (
				<NextIntlClientProvider locale="en" messages={{ authenticated }}>
					<QueryClientProvider client={queryClient}>
						<ErrorBoundary onError={onError}>{children}</ErrorBoundary>
					</QueryClientProvider>
				</NextIntlClientProvider>
			);
		},
	});
	return { onError, onSuccess, queryClient, result };
}

it("adds imported media", async () => {
	fetch.mockResolvedValue(Response.json({ mediaId: "1" }));
	const { onSuccess, result } = setup();
	act(() => result.current({ sourceUrl: "https://example.test/a.png", caption: "Caption" }));
	await waitFor(() =>
		expect(onSuccess).toHaveBeenCalledWith({ info: { mediaId: "1" }, caption: "Caption" }),
	);
});

it.each([
	["cannot be reached", () => new Response(null, { status: 204 })],
	["cannot be resolved", () => Response.json({}, { status: 500 })],
])("fails without error boundary when the url %s", async (_name, createResponse) => {
	fetch.mockResolvedValue(createResponse());
	const { onError, onSuccess, queryClient, result } = setup();
	act(() => result.current({ sourceUrl: "https://example.test/a.png" }));
	await waitFor(() =>
		expect(queryClient.getMutationCache().getAll()[0]?.state.status).toBe("error"),
	);
	expect(onError).not.toHaveBeenCalled();
	expect(onSuccess).not.toHaveBeenCalled();
});
