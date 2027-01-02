import { act, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";

import { revalidate } from "@/lib/core/app/revalidate";
import { AppRouterProvider } from "@/lib/core/navigation/AppRouterProvider";
import { useRouter } from "@/lib/core/navigation/useRouter";

const location = vi.hoisted(() => ({ pathname: "/", search: "" }));
const router = vi.hoisted(() => ({ refresh: vi.fn() }));

vi.mock("next/compat/router", () => ({ useRouter: () => null }));
vi.mock("next/navigation", () => ({
	usePathname: () => location.pathname,
	useRouter: () => router,
	useSearchParams: () => new URLSearchParams(location.search),
}));

const rendered: Array<string> = [];
const onRouteChange = vi.fn();

function Page() {
	const router = useRouter();
	rendered.push(`${router.isReady} ${router.asPath}`);
	router.events.off("routeChangeComplete", onRouteChange);
	router.events.on("routeChangeComplete", onRouteChange);

	return null;
}

function App() {
	return (
		<AppRouterProvider>
			<Page />
		</AppRouterProvider>
	);
}

beforeEach(() => {
	rendered.length = 0;
	onRouteChange.mockClear();
});

it("only provides query params after hydration", () => {
	Object.assign(location, { pathname: "/search", search: "q=a" });
	const container = document.createElement("div");
	container.innerHTML = renderToString(<App />);
	render(<App />, { container, hydrate: true });
	expect(rendered).toEqual(["false /search", "false /search", "true /search?q=a"]);
});

it("never renders a page with the query params of the previous page", () => {
	Object.assign(location, { pathname: "/", search: "" });
	const { rerender } = render(<App />);
	rendered.length = 0;
	Object.assign(location, { pathname: "/search", search: "q=a" });
	act(() => rerender(<App />));
	expect(rendered).toEqual(["true /search?q=a"]);
});

it("emits an event when only the query params change", () => {
	Object.assign(location, { pathname: "/search", search: "q=a" });
	const { rerender } = render(<App />);
	onRouteChange.mockClear();
	location.search = "q=b";
	rerender(<App />);
	expect(onRouteChange).toHaveBeenCalledTimes(1);
});

it("refreshes pages kept in the browser only after revalidation succeeded", async () => {
	const fetch = vi.spyOn(globalThis, "fetch");
	const { unmount } = render(<App />);

	fetch.mockResolvedValueOnce(new Response(null, { status: 500 }));
	await expect(revalidate({ pathname: "/dataset/a" })).rejects.toThrow();
	expect(router.refresh).not.toHaveBeenCalled();

	fetch.mockResolvedValueOnce(new Response(null, { status: 200 }));
	await revalidate({ pathname: "/dataset/a" });
	expect(router.refresh).toHaveBeenCalledTimes(1);

	unmount();
	fetch.mockResolvedValueOnce(new Response(null, { status: 200 }));
	await revalidate({ pathname: "/dataset/a" });
	expect(router.refresh).toHaveBeenCalledTimes(1);

	fetch.mockRestore();
});
