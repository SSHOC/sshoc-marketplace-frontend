import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, it, vi } from "vitest";

import { useCreateOrUpdateWorkflow } from "@/components/item-form/useCreateOrUpdateWorkflow";
import { keys as toolKeys } from "@/data/sshoc/hooks/tool-or-service";
import { keys as workflowKeys } from "@/data/sshoc/hooks/workflow";

const workflow = { persistentId: "w1", composedOf: [] };

vi.mock("@/data/sshoc/lib/useSession", () => ({ useSession: () => ({ token: null }) }));
vi.mock("@/lib/core/app/revalidate", () => ({ revalidate: vi.fn() }));
vi.mock("@/data/sshoc/api/workflow", () => ({
	createWorkflow: vi.fn(),
	updateWorkflow: vi.fn(() => Promise.resolve(workflow)),
	commitDraftWorkflow: vi.fn(() => Promise.resolve(workflow)),
}));

it("marks cached workflows as stale after saving a workflow", async () => {
	const queryClient = new QueryClient();
	const workflowDetail = workflowKeys.detail({ persistentId: "w1" });
	const workflowList = workflowKeys.list({ page: 1 });
	const toolDetail = toolKeys.detail({ persistentId: "t1" });
	for (const key of [workflowDetail, workflowList, toolDetail]) {
		queryClient.setQueryData(key, {});
	}

	const { result } = renderHook(() => useCreateOrUpdateWorkflow(), {
		wrapper({ children }: { children: ReactNode }) {
			return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
		},
	});
	act(() => {
		result.current.mutate({
			data: { persistentId: "w1", status: "approved", composedOf: [] } as never,
		});
	});
	await waitFor(() => expect(result.current.isSuccess).toBe(true));

	expect(queryClient.getQueryState(workflowDetail)?.isInvalidated).toBe(true);
	expect(queryClient.getQueryState(workflowList)?.isInvalidated).toBe(true);
	expect(queryClient.getQueryState(toolDetail)?.isInvalidated).toBe(false);
});
