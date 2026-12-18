import type { InfiniteData, UseMutationOptions } from "@tanstack/react-query";
import {
	keepPreviousData,
	useInfiniteQuery,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";

import type { AuthData } from "@/data/sshoc/api/common";
import type {
	CommitDraftWorkflow,
	CreateWorkflow,
	DeleteWorkflow,
	DeleteWorkflowVersion,
	GetMergedWorkflow,
	GetWorkflow,
	GetWorkflowDiff,
	GetWorkflowHistory,
	GetWorkflowInformationContributors,
	GetWorkflows,
	GetWorkflowSources,
	GetWorkflowVersion,
	GetWorkflowVersionDiff,
	GetWorkflowVersionInformationContributors,
	MergeWorkflows,
	RevertWorkflowToVersion,
	UpdateWorkflow,
} from "@/data/sshoc/api/workflow";
import {
	commitDraftWorkflow,
	createWorkflow,
	deleteWorkflow,
	deleteWorkflowVersion,
	getMergedWorkflow,
	getWorkflow,
	getWorkflowDiff,
	getWorkflowHistory,
	getWorkflowInformationContributors,
	getWorkflows,
	getWorkflowSources,
	getWorkflowVersion,
	getWorkflowVersionDiff,
	getWorkflowVersionInformationContributors,
	mergeWorkflows,
	revertWorkflowToVersion,
	updateWorkflow,
} from "@/data/sshoc/api/workflow";
import { keys as itemKeys } from "@/data/sshoc/hooks/item";
import { useSession } from "@/data/sshoc/lib/useSession";
import { revalidate } from "@/lib/core/app/revalidate";
import { itemRoutes } from "@/lib/core/navigation/item-routes";
import type { InfiniteQueryHookOptions, QueryHookOptions } from "@/lib/core/query/types";

// TODO: This needs some hierarchy, to be able to effectively use React Query's
// query invalidation with partial query key matching.
/** scope */
const workflow = "workflow";
/** kind */
const list = "list";
const detail = "detail";
const infinite = "infinite";
const version = "version";
const history = "history";
const informationContributors = "informationContributors";
const versionInformationContributors = "versionInformationContributors";
const merged = "merged";
const sources = "sources";
const diff = "diff";

export const keys = {
	all(auth?: AuthData) {
		return [workflow, auth ?? {}] as const;
	},
	lists(auth?: AuthData) {
		return [workflow, list, auth ?? {}] as const;
	},
	list(params: GetWorkflows.Params, auth?: AuthData) {
		return [workflow, list, params, auth ?? {}] as const;
	},
	listInfinite(params: GetWorkflows.Params, auth?: AuthData) {
		return [workflow, list, infinite, params, auth ?? {}] as const;
	},
	details(auth?: AuthData) {
		return [workflow, detail, auth ?? {}] as const;
	},
	detail(params: GetWorkflow.Params, auth?: AuthData) {
		return [workflow, detail, params, auth ?? {}] as const;
	},
	// versions(auth?: AuthData | undefined) {
	//   return [workflow, version, auth ?? {}] as const
	// },
	version(params: GetWorkflowVersion.Params, auth?: AuthData) {
		return [workflow, version, params, auth ?? {}] as const;
	},
	// histories(auth?: AuthData | undefined) {
	//   return [workflow, history, auth ?? {}] as const
	// },
	history(params: GetWorkflowHistory.Params, auth?: AuthData) {
		return [workflow, history, params, auth ?? {}] as const;
	},
	// informationContributors(auth?: AuthData | undefined) {
	//   return [workflow, informationContributors, auth ?? {}] as const
	// },
	informationContributors(params: GetWorkflowInformationContributors.Params, auth?: AuthData) {
		return [workflow, informationContributors, params, auth ?? {}] as const;
	},
	// versionInformationContributors(auth?: AuthData | undefined) {
	//   return [workflow, versionInformationContributors, auth ?? {}] as const
	// },
	versionInformationContributors(
		params: GetWorkflowVersionInformationContributors.Params,
		auth?: AuthData,
	) {
		return [workflow, versionInformationContributors, params, auth ?? {}] as const;
	},
	merged(params: GetMergedWorkflow.Params, auth?: AuthData) {
		return [workflow, merged, params, auth ?? {}] as const;
	},
	sources(params: GetWorkflowSources.Params, auth?: AuthData) {
		return [workflow, sources, params, auth ?? {}] as const;
	},
	diff(params: GetWorkflowDiff.Params, auth?: AuthData) {
		return [workflow, diff, params, auth ?? {}] as const;
	},
	diffVersion(params: GetWorkflowVersionDiff.Params, auth?: AuthData) {
		return [workflow, version, diff, params, auth ?? {}] as const;
	},
};

export function useWorkflows<TData = GetWorkflows.Response>(
	params: GetWorkflows.Params,
	auth?: AuthData,
	options?: QueryHookOptions<GetWorkflows.Response, Error, TData, ReturnType<typeof keys.list>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.list(params, session),
		queryFn: ({ signal }) => {
			return getWorkflows(params, session, { signal });
		},
		placeholderData: keepPreviousData,
		...options,
	});
}

export function useWorkflowsInfinite<TData = InfiniteData<GetWorkflows.Response>>(
	params: GetWorkflows.Params,
	auth?: AuthData,
	options?: InfiniteQueryHookOptions<
		GetWorkflows.Response,
		Error,
		TData,
		ReturnType<typeof keys.listInfinite>
	>,
) {
	const session = useSession(auth);
	return useInfiniteQuery({
		queryKey: keys.listInfinite(params, session),
		queryFn: ({ signal, pageParam }) => {
			return getWorkflows({ ...params, page: pageParam }, session, { signal });
		},
		initialPageParam: params.page,
		placeholderData: keepPreviousData,
		...options,
		getNextPageParam(lastPage, _allPages) {
			if (lastPage.page < lastPage.pages) {
				return lastPage.page + 1;
			}
			return undefined;
		},
	});
}

export function useWorkflow<TData = GetWorkflow.Response>(
	params: GetWorkflow.Params,
	auth?: AuthData,
	options?: QueryHookOptions<GetWorkflow.Response, Error, TData, ReturnType<typeof keys.detail>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.detail(params, session),
		queryFn: ({ signal }) => {
			return getWorkflow(params, session, { signal });
		},
		...options,
	});
}

export function useWorkflowVersion<TData = GetWorkflowVersion.Response>(
	params: GetWorkflowVersion.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetWorkflowVersion.Response,
		Error,
		TData,
		ReturnType<typeof keys.version>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.version(params, session),
		queryFn: ({ signal }) => {
			return getWorkflowVersion(params, session, { signal });
		},
		...options,
	});
}

export function useWorkflowHistory<TData = GetWorkflowHistory.Response>(
	params: GetWorkflowHistory.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetWorkflowHistory.Response,
		Error,
		TData,
		ReturnType<typeof keys.history>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.history(params, session),
		queryFn: ({ signal }) => {
			return getWorkflowHistory(params, session, { signal });
		},
		...options,
	});
}

export function useWorkflowInformationContributors<
	TData = GetWorkflowInformationContributors.Response,
>(
	params: GetWorkflowInformationContributors.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetWorkflowInformationContributors.Response,
		Error,
		TData,
		ReturnType<typeof keys.informationContributors>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.informationContributors(params, session),
		queryFn: ({ signal }) => {
			return getWorkflowInformationContributors(params, session, { signal });
		},
		...options,
	});
}

export function useWorkflowVersionInformationContributors<
	TData = GetWorkflowVersionInformationContributors.Response,
>(
	params: GetWorkflowVersionInformationContributors.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetWorkflowVersionInformationContributors.Response,
		Error,
		TData,
		ReturnType<typeof keys.versionInformationContributors>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.versionInformationContributors(params, session),
		queryFn: ({ signal }) => {
			return getWorkflowVersionInformationContributors(params, session, { signal });
		},
		...options,
	});
}

export function useCreateWorkflow(
	params: CreateWorkflow.Params,
	auth?: AuthData,
	options?: UseMutationOptions<CreateWorkflow.Response, Error, { data: CreateWorkflow.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: CreateWorkflow.Body }) => {
			return createWorkflow(params, data, session);
		},
		...options,
		onSuccess(workflow, ...args) {
			const pathname = itemRoutes.ItemPage("workflow")({
				persistentId: workflow.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			options?.onSuccess?.(workflow, ...args);
		},
	});
}

export function useUpdateWorkflow(
	params: UpdateWorkflow.Params,
	auth?: AuthData,
	options?: UseMutationOptions<UpdateWorkflow.Response, Error, { data: UpdateWorkflow.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: UpdateWorkflow.Body }) => {
			return updateWorkflow(params, data, session);
		},
		...options,
		onSuccess(workflow, ...args) {
			const pathname = itemRoutes.ItemPage("workflow")({
				persistentId: workflow.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({
				queryKey: keys.detail({ persistentId: params.persistentId }),
			});
			options?.onSuccess?.(workflow, ...args);
		},
	});
}

export function useDeleteWorkflow(
	params: DeleteWorkflow.Params,
	auth?: AuthData,
	options?: UseMutationOptions<DeleteWorkflow.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return deleteWorkflow(params, session);
		},
		...options,
		onSuccess(...args) {
			const pathname = itemRoutes.ItemPage("workflow")({
				persistentId: params.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({
				queryKey: keys.detail({ persistentId: params.persistentId }),
			});
			options?.onSuccess?.(...args);
		},
	});
}

export function useDeleteWorkflowVersion(
	params: DeleteWorkflowVersion.Params,
	auth?: AuthData,
	options?: UseMutationOptions<DeleteWorkflowVersion.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return deleteWorkflowVersion(params, session);
		},
		...options,
		onSuccess(...args) {
			const pathname = itemRoutes.ItemPage("workflow")({
				persistentId: params.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({
				queryKey: keys.detail({ persistentId: params.persistentId }),
			});
			queryClient.invalidateQueries({ queryKey: itemKeys.drafts() });
			options?.onSuccess?.(...args);
		},
	});
}

export function useRevertWorkflowToVersion(
	params: RevertWorkflowToVersion.Params,
	auth?: AuthData,
	options?: UseMutationOptions<RevertWorkflowToVersion.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return revertWorkflowToVersion(params, session);
		},
		...options,
		onSuccess(workflow, ...args) {
			const pathname = itemRoutes.ItemPage("workflow")({
				persistentId: workflow.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({
				queryKey: keys.detail({ persistentId: params.persistentId }),
			});
			options?.onSuccess?.(workflow, ...args);
		},
	});
}

export const useApproveWorkflowVersion = useRevertWorkflowToVersion;
export const useRejectWorkflowVersion = useDeleteWorkflowVersion;

export function useCommitDraftWorkflow(
	params: CommitDraftWorkflow.Params,
	auth?: AuthData,
	options?: UseMutationOptions<CommitDraftWorkflow.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return commitDraftWorkflow(params, session);
		},
		...options,
		onSuccess(workflow, ...args) {
			const pathname = itemRoutes.ItemPage("workflow")({
				persistentId: workflow.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({
				queryKey: keys.detail({ persistentId: params.persistentId }),
			});
			queryClient.invalidateQueries({ queryKey: itemKeys.drafts() });
			options?.onSuccess?.(workflow, ...args);
		},
	});
}

export function useMergedWorkflow<TData = GetMergedWorkflow.Response>(
	params: GetMergedWorkflow.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetMergedWorkflow.Response,
		Error,
		TData,
		ReturnType<typeof keys.merged>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.merged(params, session),
		queryFn: ({ signal }) => {
			return getMergedWorkflow(params, session, { signal });
		},
		...options,
	});
}

export function useMergeWorkflows(
	params: MergeWorkflows.Params,
	auth?: AuthData,
	options?: UseMutationOptions<MergeWorkflows.Response, Error, { data: MergeWorkflows.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: MergeWorkflows.Body }) => {
			return mergeWorkflows(params, data, session);
		},
		...options,
		onSuccess(workflow, ...args) {
			const pathname = itemRoutes.ItemPage("workflow")({
				persistentId: workflow.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			options?.onSuccess?.(workflow, ...args);
		},
	});
}

export function useWorkflowDiff<TData = GetWorkflowDiff.Response>(
	params: GetWorkflowDiff.Params,
	auth?: AuthData,
	options?: QueryHookOptions<GetWorkflowDiff.Response, Error, TData, ReturnType<typeof keys.diff>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.diff(params, session),
		queryFn: ({ signal }) => {
			return getWorkflowDiff(params, session, { signal });
		},
		...options,
	});
}

export function useWorkflowVersionDiff<TData = GetWorkflowVersionDiff.Response>(
	params: GetWorkflowVersionDiff.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetWorkflowVersionDiff.Response,
		Error,
		TData,
		ReturnType<typeof keys.diffVersion>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.diffVersion(params, session),
		queryFn: ({ signal }) => {
			return getWorkflowVersionDiff(params, session, { signal });
		},
		...options,
	});
}

export function useWorkflowSources<TData = GetWorkflowSources.Response>(
	params: GetWorkflowSources.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetWorkflowSources.Response,
		Error,
		TData,
		ReturnType<typeof keys.sources>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.sources(params, session),
		queryFn: ({ signal }) => {
			return getWorkflowSources(params, session, { signal });
		},
		...options,
	});
}
