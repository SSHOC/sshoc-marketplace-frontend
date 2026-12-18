import { dehydrate, QueryClient } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, it, vi } from "vitest";

import type { GetItemCategories } from "@/data/sshoc/api/item";
import { searchItems } from "@/data/sshoc/api/item";
import { keys, useItemCategories, useItemSearchInfinite } from "@/data/sshoc/hooks/item";
import { QueryProvider } from "@/lib/core/query/QueryProvider";

vi.mock("@/data/sshoc/lib/useSession", () => ({ useSession: () => ({ token: null }) }));
vi.mock("@/data/sshoc/api/item", () => ({
	getItemCategories: vi.fn(() => Promise.resolve({ dataset: "Dataset" })),
	searchItems: vi.fn(({ page = 1 }: { page?: number }) =>
		Promise.resolve({ page, pages: 2, items: [] }),
	),
}));

function createWrapper(state?: ReturnType<typeof dehydrate>) {
	const queryClient = new QueryClient();
	return function Wrapper({ children }: { children: ReactNode }) {
		return (
			<QueryProvider client={queryClient} state={state}>
				{children}
			</QueryProvider>
		);
	};
}

it("restores server-side query state from page props", () => {
	const server = new QueryClient();
	const categories = { dataset: "Dataset" } as unknown as GetItemCategories.Response;
	server.setQueryData(keys.categories({ token: null }), categories);
	const state = dehydrate(server);
	/** Next.js requires page props to be serializable as JSON, without `undefined` values. */
	const serialized = JSON.parse(JSON.stringify(state)) as typeof state;
	expect(serialized).toStrictEqual(state);

	const { result } = renderHook(() => useItemCategories(), { wrapper: createWrapper(serialized) });
	expect(result.current.data).toEqual(categories);
});

it("loads pages until the last one", async () => {
	const { result } = renderHook(() => useItemSearchInfinite({ q: "a" }), {
		wrapper: createWrapper(),
	});
	await waitFor(() => expect(result.current.hasNextPage).toBe(true));
	expect(vi.mocked(searchItems).mock.calls[0]?.[0].page).toBeUndefined();
	await act(() => result.current.fetchNextPage());
	await waitFor(() => expect(result.current.data?.pages.map((p) => p.page)).toEqual([1, 2]));
	expect(result.current.hasNextPage).toBe(false);
});
