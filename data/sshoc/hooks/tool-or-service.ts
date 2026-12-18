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
	CommitDraftTool,
	CreateTool,
	DeleteTool,
	DeleteToolVersion,
	GetMergedTool,
	GetTool,
	GetToolDiff,
	GetToolHistory,
	GetToolInformationContributors,
	GetTools,
	GetToolSources,
	GetToolVersion,
	GetToolVersionDiff,
	GetToolVersionInformationContributors,
	MergeTools,
	RevertToolToVersion,
	UpdateTool,
} from "@/data/sshoc/api/tool-or-service";
import {
	commitDraftTool,
	createTool,
	deleteTool,
	deleteToolVersion,
	getMergedTool,
	getTool,
	getToolDiff,
	getToolHistory,
	getToolInformationContributors,
	getTools,
	getToolSources,
	getToolVersion,
	getToolVersionDiff,
	getToolVersionInformationContributors,
	mergeTools,
	revertToolToVersion,
	updateTool,
} from "@/data/sshoc/api/tool-or-service";
import { keys as itemKeys } from "@/data/sshoc/hooks/item";
import { useSession } from "@/data/sshoc/lib/useSession";
import { revalidate } from "@/lib/core/app/revalidate";
import { itemRoutes } from "@/lib/core/navigation/item-routes";
import type { InfiniteQueryHookOptions, QueryHookOptions } from "@/lib/core/query/types";

// TODO: This needs some hierarchy, to be able to effectively use React Query's
// query invalidation with partial query key matching.
/** scope */
const tool = "tool-or-service";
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
		return [tool, auth ?? {}] as const;
	},
	lists(auth?: AuthData) {
		return [tool, list, auth ?? {}] as const;
	},
	list(params: GetTools.Params, auth?: AuthData) {
		return [tool, list, params, auth ?? {}] as const;
	},
	listInfinite(params: GetTools.Params, auth?: AuthData) {
		return [tool, list, infinite, params, auth ?? {}] as const;
	},
	details(auth?: AuthData) {
		return [tool, detail, auth ?? {}] as const;
	},
	detail(params: GetTool.Params, auth?: AuthData) {
		return [tool, detail, params, auth ?? {}] as const;
	},
	// versions(auth?: AuthData | undefined) {
	//   return [tool, version, auth ?? {}] as const
	// },
	version(params: GetToolVersion.Params, auth?: AuthData) {
		return [tool, version, params, auth ?? {}] as const;
	},
	// histories(auth?: AuthData | undefined) {
	//   return [tool, history, auth ?? {}] as const
	// },
	history(params: GetToolHistory.Params, auth?: AuthData) {
		return [tool, history, params, auth ?? {}] as const;
	},
	// informationContributors(auth?: AuthData | undefined) {
	//   return [tool, informationContributors, auth ?? {}] as const
	// },
	informationContributors(params: GetToolInformationContributors.Params, auth?: AuthData) {
		return [tool, informationContributors, params, auth ?? {}] as const;
	},
	// versionInformationContributors(auth?: AuthData | undefined) {
	//   return [tool, versionInformationContributors, auth ?? {}] as const
	// },
	versionInformationContributors(
		params: GetToolVersionInformationContributors.Params,
		auth?: AuthData,
	) {
		return [tool, versionInformationContributors, params, auth ?? {}] as const;
	},
	merged(params: GetMergedTool.Params, auth?: AuthData) {
		return [tool, merged, params, auth ?? {}] as const;
	},
	sources(params: GetToolSources.Params, auth?: AuthData) {
		return [tool, sources, params, auth ?? {}] as const;
	},
	diff(params: GetToolDiff.Params, auth?: AuthData) {
		return [tool, diff, params, auth ?? {}] as const;
	},
	diffVersion(params: GetToolVersionDiff.Params, auth?: AuthData) {
		return [tool, version, diff, params, auth ?? {}] as const;
	},
};

export function useTools<TData = GetTools.Response>(
	params: GetTools.Params,
	auth?: AuthData,
	options?: QueryHookOptions<GetTools.Response, Error, TData, ReturnType<typeof keys.list>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.list(params, session),
		queryFn: ({ signal }) => {
			return getTools(params, session, { signal });
		},
		placeholderData: keepPreviousData,
		...options,
	});
}

export function useToolsInfinite<TData = InfiniteData<GetTools.Response>>(
	params: GetTools.Params,
	auth?: AuthData,
	options?: InfiniteQueryHookOptions<
		GetTools.Response,
		Error,
		TData,
		ReturnType<typeof keys.listInfinite>
	>,
) {
	const session = useSession(auth);
	return useInfiniteQuery({
		queryKey: keys.listInfinite(params, session),
		queryFn: ({ signal, pageParam }) => {
			return getTools({ ...params, page: pageParam }, session, { signal });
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

export function useTool<TData = GetTool.Response>(
	params: GetTool.Params,
	auth?: AuthData,
	options?: QueryHookOptions<GetTool.Response, Error, TData, ReturnType<typeof keys.detail>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.detail(params, session),
		queryFn: ({ signal }) => {
			return getTool(params, session, { signal });
		},
		...options,
	});
}

export function useToolVersion<TData = GetToolVersion.Response>(
	params: GetToolVersion.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetToolVersion.Response,
		Error,
		TData,
		ReturnType<typeof keys.version>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.version(params, session),
		queryFn: ({ signal }) => {
			return getToolVersion(params, session, { signal });
		},
		...options,
	});
}

export function useToolHistory<TData = GetToolHistory.Response>(
	params: GetToolHistory.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetToolHistory.Response,
		Error,
		TData,
		ReturnType<typeof keys.history>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.history(params, session),
		queryFn: ({ signal }) => {
			return getToolHistory(params, session, { signal });
		},
		...options,
	});
}

export function useToolInformationContributors<TData = GetToolInformationContributors.Response>(
	params: GetToolInformationContributors.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetToolInformationContributors.Response,
		Error,
		TData,
		ReturnType<typeof keys.informationContributors>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.informationContributors(params, session),
		queryFn: ({ signal }) => {
			return getToolInformationContributors(params, session, { signal });
		},
		...options,
	});
}

export function useToolVersionInformationContributors<
	TData = GetToolVersionInformationContributors.Response,
>(
	params: GetToolVersionInformationContributors.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetToolVersionInformationContributors.Response,
		Error,
		TData,
		ReturnType<typeof keys.versionInformationContributors>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.versionInformationContributors(params, session),
		queryFn: ({ signal }) => {
			return getToolVersionInformationContributors(params, session, { signal });
		},
		...options,
	});
}

export function useCreateTool(
	params: CreateTool.Params,
	auth?: AuthData,
	options?: UseMutationOptions<CreateTool.Response, Error, { data: CreateTool.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: CreateTool.Body }) => {
			return createTool(params, data, session);
		},
		...options,
		onSuccess(tool, ...args) {
			const pathname = itemRoutes.ItemPage("tool-or-service")({
				persistentId: tool.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			options?.onSuccess?.(tool, ...args);
		},
	});
}

export function useUpdateTool(
	params: UpdateTool.Params,
	auth?: AuthData,
	options?: UseMutationOptions<UpdateTool.Response, Error, { data: UpdateTool.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: UpdateTool.Body }) => {
			return updateTool(params, data, session);
		},
		...options,
		onSuccess(tool, ...args) {
			const pathname = itemRoutes.ItemPage("tool-or-service")({
				persistentId: tool.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({
				queryKey: keys.detail({ persistentId: params.persistentId }),
			});
			options?.onSuccess?.(tool, ...args);
		},
	});
}

export function useDeleteTool(
	params: DeleteTool.Params,
	auth?: AuthData,
	options?: UseMutationOptions<DeleteTool.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return deleteTool(params, session);
		},
		...options,
		onSuccess(...args) {
			const pathname = itemRoutes.ItemPage("tool-or-service")({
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

export function useDeleteToolVersion(
	params: DeleteToolVersion.Params,
	auth?: AuthData,
	options?: UseMutationOptions<DeleteToolVersion.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return deleteToolVersion(params, session);
		},
		...options,
		onSuccess(...args) {
			const pathname = itemRoutes.ItemPage("tool-or-service")({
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

export function useRevertToolToVersion(
	params: RevertToolToVersion.Params,
	auth?: AuthData,
	options?: UseMutationOptions<RevertToolToVersion.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return revertToolToVersion(params, session);
		},
		...options,
		onSuccess(tool, ...args) {
			const pathname = itemRoutes.ItemPage("tool-or-service")({
				persistentId: tool.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({
				queryKey: keys.detail({ persistentId: params.persistentId }),
			});
			options?.onSuccess?.(tool, ...args);
		},
	});
}

export const useApproveToolVersion = useRevertToolToVersion;
export const useRejectToolVersion = useDeleteToolVersion;

export function useCommitDraftTool(
	params: CommitDraftTool.Params,
	auth?: AuthData,
	options?: UseMutationOptions<CommitDraftTool.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return commitDraftTool(params, session);
		},
		...options,
		onSuccess(tool, ...args) {
			const pathname = itemRoutes.ItemPage("tool-or-service")({
				persistentId: tool.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({
				queryKey: keys.detail({ persistentId: params.persistentId }),
			});
			queryClient.invalidateQueries({ queryKey: itemKeys.drafts() });
			options?.onSuccess?.(tool, ...args);
		},
	});
}

export function useMergedTool<TData = GetMergedTool.Response>(
	params: GetMergedTool.Params,
	auth?: AuthData,
	options?: QueryHookOptions<GetMergedTool.Response, Error, TData, ReturnType<typeof keys.merged>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.merged(params, session),
		queryFn: ({ signal }) => {
			return getMergedTool(params, session, { signal });
		},
		...options,
	});
}

export function useMergeTools(
	params: MergeTools.Params,
	auth?: AuthData,
	options?: UseMutationOptions<MergeTools.Response, Error, { data: MergeTools.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: MergeTools.Body }) => {
			return mergeTools(params, data, session);
		},
		...options,
		onSuccess(tool, ...args) {
			const pathname = itemRoutes.ItemPage("tool-or-service")({
				persistentId: tool.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			options?.onSuccess?.(tool, ...args);
		},
	});
}

export function useToolDiff<TData = GetToolDiff.Response>(
	params: GetToolDiff.Params,
	auth?: AuthData,
	options?: QueryHookOptions<GetToolDiff.Response, Error, TData, ReturnType<typeof keys.diff>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.diff(params, session),
		queryFn: ({ signal }) => {
			return getToolDiff(params, session, { signal });
		},
		...options,
	});
}

export function useToolVersionDiff<TData = GetToolVersionDiff.Response>(
	params: GetToolVersionDiff.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetToolVersionDiff.Response,
		Error,
		TData,
		ReturnType<typeof keys.diffVersion>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.diffVersion(params, session),
		queryFn: ({ signal }) => {
			return getToolVersionDiff(params, session, { signal });
		},
		...options,
	});
}

export function useToolSources<TData = GetToolSources.Response>(
	params: GetToolSources.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetToolSources.Response,
		Error,
		TData,
		ReturnType<typeof keys.sources>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.sources(params, session),
		queryFn: ({ signal }) => {
			return getToolSources(params, session, { signal });
		},
		...options,
	});
}
