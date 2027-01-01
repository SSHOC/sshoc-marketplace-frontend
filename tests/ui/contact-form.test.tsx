import { QueryClientProvider } from "@tanstack/react-query";
import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { Component, type ReactNode } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { ContactForm } from "@/components/contact/ContactForm";
import { useSubmitContactForm } from "@/components/contact/useSubmitContactForm";
import { createQueryClient } from "@/lib/core/query/create-query-client";
import common from "@/messages/en/common.json";

vi.mock("next/compat/router", () => ({ useRouter: () => ({ isReady: false, push: vi.fn() }) }));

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

it("keeps server errors in the contact form instead of the error boundary", async () => {
	fetch.mockResolvedValue(new Response(null, { status: 500 }));
	const messages = { error: "", mutate: "", success: "" };
	const queryClient = createQueryClient({ query: messages, mutation: messages });
	const onError = vi.fn();
	const onFormError = vi.fn();
	const { result } = renderHook(() => useSubmitContactForm(), {
		wrapper({ children }: { children: ReactNode }) {
			return (
				<QueryClientProvider client={queryClient}>
					<ErrorBoundary onError={onError}>{children}</ErrorBoundary>
				</QueryClientProvider>
			);
		},
	});
	act(() => {
		result.current.mutate(
			{ data: { email: "a@example.test", subject: "S", message: "M" } },
			{ onError: onFormError },
		);
	});
	await waitFor(() => expect(onFormError).toHaveBeenCalled());
	expect(onError).not.toHaveBeenCalled();
});

it("shows why the contact form could not be submitted", async () => {
	fetch.mockResolvedValue(new Response(null, { status: 500, statusText: "Internal Server Error" }));
	const messages = { error: "", mutate: "", success: "" };
	const queryClient = createQueryClient({ query: messages, mutation: messages });
	render(
		<NextIntlClientProvider locale="en" messages={{ common }}>
			<QueryClientProvider client={queryClient}>
				<ContactForm />
			</QueryClientProvider>
		</NextIntlClientProvider>,
	);
	const user = userEvent.setup();
	expect(screen.getByRole("alert").textContent).toBe("");
	await user.type(screen.getByRole("textbox", { name: /Email address/ }), "a@example.test");
	await user.type(screen.getByRole("textbox", { name: /Subject/ }), "Subject");
	await user.type(screen.getByRole("textbox", { name: /Message/ }), "Message");
	await user.click(screen.getByRole("button", { name: "Submit" }));
	await waitFor(() =>
		expect(screen.getByRole("alert").textContent).toBe(
			"Failed to submit contact form. (Internal Server Error)",
		),
	);
	expect((screen.getByRole("textbox", { name: /Message/ }) as HTMLTextAreaElement).value).toBe(
		"Message",
	);
});
