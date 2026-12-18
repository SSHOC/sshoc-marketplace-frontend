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
	CommitDraftTrainingMaterial,
	CreateTrainingMaterial,
	DeleteTrainingMaterial,
	DeleteTrainingMaterialVersion,
	GetMergedTrainingMaterial,
	GetTrainingMaterial,
	GetTrainingMaterialDiff,
	GetTrainingMaterialHistory,
	GetTrainingMaterialInformationContributors,
	GetTrainingMaterials,
	GetTrainingMaterialSources,
	GetTrainingMaterialVersion,
	GetTrainingMaterialVersionDiff,
	GetTrainingMaterialVersionInformationContributors,
	MergeTrainingMaterials,
	RevertTrainingMaterialToVersion,
	UpdateTrainingMaterial,
} from "@/data/sshoc/api/training-material";
import {
	commitDraftTrainingMaterial,
	createTrainingMaterial,
	deleteTrainingMaterial,
	deleteTrainingMaterialVersion,
	getMergedTrainingMaterial,
	getTrainingMaterial,
	getTrainingMaterialDiff,
	getTrainingMaterialHistory,
	getTrainingMaterialInformationContributors,
	getTrainingMaterials,
	getTrainingMaterialSources,
	getTrainingMaterialVersion,
	getTrainingMaterialVersionDiff,
	getTrainingMaterialVersionInformationContributors,
	mergeTrainingMaterials,
	revertTrainingMaterialToVersion,
	updateTrainingMaterial,
} from "@/data/sshoc/api/training-material";
import { keys as itemKeys } from "@/data/sshoc/hooks/item";
import { useSession } from "@/data/sshoc/lib/useSession";
import { revalidate } from "@/lib/core/app/revalidate";
import { itemRoutes } from "@/lib/core/navigation/item-routes";
import type { InfiniteQueryHookOptions, QueryHookOptions } from "@/lib/core/query/types";

// TODO: This needs some hierarchy, to be able to effectively use React Query's
// query invalidation with partial query key matching.
/** scope */
const trainingMaterial = "training-material";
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
		return [trainingMaterial, auth ?? {}] as const;
	},
	lists(auth?: AuthData) {
		return [trainingMaterial, list, auth ?? {}] as const;
	},
	list(params: GetTrainingMaterials.Params, auth?: AuthData) {
		return [trainingMaterial, list, params, auth ?? {}] as const;
	},
	listInfinite(params: GetTrainingMaterials.Params, auth?: AuthData) {
		return [trainingMaterial, list, infinite, params, auth ?? {}] as const;
	},
	details(auth?: AuthData) {
		return [trainingMaterial, detail, auth ?? {}] as const;
	},
	detail(params: GetTrainingMaterial.Params, auth?: AuthData) {
		return [trainingMaterial, detail, params, auth ?? {}] as const;
	},
	// versions(auth?: AuthData | undefined) {
	//   return [trainingMaterial, version, auth ?? {}] as const
	// },
	version(params: GetTrainingMaterialVersion.Params, auth?: AuthData) {
		return [trainingMaterial, version, params, auth ?? {}] as const;
	},
	// histories(auth?: AuthData | undefined) {
	//   return [trainingMaterial, history, auth ?? {}] as const
	// },
	history(params: GetTrainingMaterialHistory.Params, auth?: AuthData) {
		return [trainingMaterial, history, params, auth ?? {}] as const;
	},
	// informationContributors(auth?: AuthData | undefined) {
	//   return [trainingMaterial, informationContributors, auth ?? {}] as const
	// },
	informationContributors(
		params: GetTrainingMaterialInformationContributors.Params,
		auth?: AuthData,
	) {
		return [trainingMaterial, informationContributors, params, auth ?? {}] as const;
	},
	// versionInformationContributors(auth?: AuthData | undefined) {
	//   return [trainingMaterial, versionInformationContributors, auth ?? {}] as const
	// },
	versionInformationContributors(
		params: GetTrainingMaterialVersionInformationContributors.Params,
		auth?: AuthData,
	) {
		return [trainingMaterial, versionInformationContributors, params, auth ?? {}] as const;
	},
	merged(params: GetMergedTrainingMaterial.Params, auth?: AuthData) {
		return [trainingMaterial, merged, params, auth ?? {}] as const;
	},
	sources(params: GetTrainingMaterialSources.Params, auth?: AuthData) {
		return [trainingMaterial, sources, params, auth ?? {}] as const;
	},
	diff(params: GetTrainingMaterialDiff.Params, auth?: AuthData) {
		return [trainingMaterial, diff, params, auth ?? {}] as const;
	},
	diffVersion(params: GetTrainingMaterialVersionDiff.Params, auth?: AuthData) {
		return [trainingMaterial, version, diff, params, auth ?? {}] as const;
	},
};

export function useTrainingMaterials<TData = GetTrainingMaterials.Response>(
	params: GetTrainingMaterials.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetTrainingMaterials.Response,
		Error,
		TData,
		ReturnType<typeof keys.list>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.list(params, session),
		queryFn: ({ signal }) => {
			return getTrainingMaterials(params, session, { signal });
		},
		placeholderData: keepPreviousData,
		...options,
	});
}

export function useTrainingMaterialsInfinite<TData = InfiniteData<GetTrainingMaterials.Response>>(
	params: GetTrainingMaterials.Params,
	auth?: AuthData,
	options?: InfiniteQueryHookOptions<
		GetTrainingMaterials.Response,
		Error,
		TData,
		ReturnType<typeof keys.listInfinite>
	>,
) {
	const session = useSession(auth);
	return useInfiniteQuery({
		queryKey: keys.listInfinite(params, session),
		queryFn: ({ signal, pageParam }) => {
			return getTrainingMaterials({ ...params, page: pageParam }, session, { signal });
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

export function useTrainingMaterial<TData = GetTrainingMaterial.Response>(
	params: GetTrainingMaterial.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetTrainingMaterial.Response,
		Error,
		TData,
		ReturnType<typeof keys.detail>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.detail(params, session),
		queryFn: ({ signal }) => {
			return getTrainingMaterial(params, session, { signal });
		},
		...options,
	});
}

export function useTrainingMaterialVersion<TData = GetTrainingMaterialVersion.Response>(
	params: GetTrainingMaterialVersion.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetTrainingMaterialVersion.Response,
		Error,
		TData,
		ReturnType<typeof keys.version>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.version(params, session),
		queryFn: ({ signal }) => {
			return getTrainingMaterialVersion(params, session, { signal });
		},
		...options,
	});
}

export function useTrainingMaterialHistory<TData = GetTrainingMaterialHistory.Response>(
	params: GetTrainingMaterialHistory.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetTrainingMaterialHistory.Response,
		Error,
		TData,
		ReturnType<typeof keys.history>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.history(params, session),
		queryFn: ({ signal }) => {
			return getTrainingMaterialHistory(params, session, { signal });
		},
		...options,
	});
}

export function useTrainingMaterialInformationContributors<
	TData = GetTrainingMaterialInformationContributors.Response,
>(
	params: GetTrainingMaterialInformationContributors.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetTrainingMaterialInformationContributors.Response,
		Error,
		TData,
		ReturnType<typeof keys.informationContributors>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.informationContributors(params, session),
		queryFn: ({ signal }) => {
			return getTrainingMaterialInformationContributors(params, session, { signal });
		},
		...options,
	});
}

export function useTrainingMaterialVersionInformationContributors<
	TData = GetTrainingMaterialVersionInformationContributors.Response,
>(
	params: GetTrainingMaterialVersionInformationContributors.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetTrainingMaterialVersionInformationContributors.Response,
		Error,
		TData,
		ReturnType<typeof keys.versionInformationContributors>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.versionInformationContributors(params, session),
		queryFn: ({ signal }) => {
			return getTrainingMaterialVersionInformationContributors(params, session, { signal });
		},
		...options,
	});
}

export function useCreateTrainingMaterial(
	params: CreateTrainingMaterial.Params,
	auth?: AuthData,
	options?: UseMutationOptions<
		CreateTrainingMaterial.Response,
		Error,
		{ data: CreateTrainingMaterial.Body }
	>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: CreateTrainingMaterial.Body }) => {
			return createTrainingMaterial(params, data, session);
		},
		...options,
		onSuccess(trainingMaterial, ...args) {
			const pathname = itemRoutes.ItemPage("training-material")({
				persistentId: trainingMaterial.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			options?.onSuccess?.(trainingMaterial, ...args);
		},
	});
}

export function useUpdateTrainingMaterial(
	params: UpdateTrainingMaterial.Params,
	auth?: AuthData,
	options?: UseMutationOptions<
		UpdateTrainingMaterial.Response,
		Error,
		{ data: UpdateTrainingMaterial.Body }
	>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: UpdateTrainingMaterial.Body }) => {
			return updateTrainingMaterial(params, data, session);
		},
		...options,
		onSuccess(trainingMaterial, ...args) {
			const pathname = itemRoutes.ItemPage("training-material")({
				persistentId: trainingMaterial.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({
				queryKey: keys.detail({ persistentId: params.persistentId }),
			});
			options?.onSuccess?.(trainingMaterial, ...args);
		},
	});
}

export function useDeleteTrainingMaterial(
	params: DeleteTrainingMaterial.Params,
	auth?: AuthData,
	options?: UseMutationOptions<DeleteTrainingMaterial.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return deleteTrainingMaterial(params, session);
		},
		...options,
		onSuccess(...args) {
			const pathname = itemRoutes.ItemPage("training-material")({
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

export function useDeleteTrainingMaterialVersion(
	params: DeleteTrainingMaterialVersion.Params,
	auth?: AuthData,
	options?: UseMutationOptions<DeleteTrainingMaterialVersion.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return deleteTrainingMaterialVersion(params, session);
		},
		...options,
		onSuccess(...args) {
			const pathname = itemRoutes.ItemPage("training-material")({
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

export function useRevertTrainingMaterialToVersion(
	params: RevertTrainingMaterialToVersion.Params,
	auth?: AuthData,
	options?: UseMutationOptions<RevertTrainingMaterialToVersion.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return revertTrainingMaterialToVersion(params, session);
		},
		...options,
		onSuccess(trainingMaterial, ...args) {
			const pathname = itemRoutes.ItemPage("training-material")({
				persistentId: trainingMaterial.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({
				queryKey: keys.detail({ persistentId: params.persistentId }),
			});
			options?.onSuccess?.(trainingMaterial, ...args);
		},
	});
}

export const useApproveTrainingMaterialVersion = useRevertTrainingMaterialToVersion;
export const useRejectTrainingMaterialVersion = useDeleteTrainingMaterialVersion;

export function useCommitDraftTrainingMaterial(
	params: CommitDraftTrainingMaterial.Params,
	auth?: AuthData,
	options?: UseMutationOptions<CommitDraftTrainingMaterial.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return commitDraftTrainingMaterial(params, session);
		},
		...options,
		onSuccess(trainingMaterial, ...args) {
			const pathname = itemRoutes.ItemPage("training-material")({
				persistentId: trainingMaterial.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({
				queryKey: keys.detail({ persistentId: params.persistentId }),
			});
			queryClient.invalidateQueries({ queryKey: itemKeys.drafts() });
			options?.onSuccess?.(trainingMaterial, ...args);
		},
	});
}

export function useMergedTrainingMaterial<TData = GetMergedTrainingMaterial.Response>(
	params: GetMergedTrainingMaterial.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetMergedTrainingMaterial.Response,
		Error,
		TData,
		ReturnType<typeof keys.merged>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.merged(params, session),
		queryFn: ({ signal }) => {
			return getMergedTrainingMaterial(params, session, { signal });
		},
		...options,
	});
}

export function useMergeTrainingMaterials(
	params: MergeTrainingMaterials.Params,
	auth?: AuthData,
	options?: UseMutationOptions<
		MergeTrainingMaterials.Response,
		Error,
		{ data: MergeTrainingMaterials.Body }
	>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: MergeTrainingMaterials.Body }) => {
			return mergeTrainingMaterials(params, data, session);
		},
		...options,
		onSuccess(trainingMaterial, ...args) {
			const pathname = itemRoutes.ItemPage("training-material")({
				persistentId: trainingMaterial.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			options?.onSuccess?.(trainingMaterial, ...args);
		},
	});
}

export function useTrainingMaterialDiff<TData = GetTrainingMaterialDiff.Response>(
	params: GetTrainingMaterialDiff.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetTrainingMaterialDiff.Response,
		Error,
		TData,
		ReturnType<typeof keys.diff>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.diff(params, session),
		queryFn: ({ signal }) => {
			return getTrainingMaterialDiff(params, session, { signal });
		},
		...options,
	});
}

export function useTrainingMaterialVersionDiff<TData = GetTrainingMaterialVersionDiff.Response>(
	params: GetTrainingMaterialVersionDiff.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetTrainingMaterialVersionDiff.Response,
		Error,
		TData,
		ReturnType<typeof keys.diffVersion>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.diffVersion(params, session),
		queryFn: ({ signal }) => {
			return getTrainingMaterialVersionDiff(params, session, { signal });
		},
		...options,
	});
}

export function useTrainingMaterialSources<TData = GetTrainingMaterialSources.Response>(
	params: GetTrainingMaterialSources.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetTrainingMaterialSources.Response,
		Error,
		TData,
		ReturnType<typeof keys.sources>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.sources(params, session),
		queryFn: ({ signal }) => {
			return getTrainingMaterialSources(params, session, { signal });
		},
		...options,
	});
}
