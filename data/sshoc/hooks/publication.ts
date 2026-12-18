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
	CommitDraftPublication,
	CreatePublication,
	DeletePublication,
	DeletePublicationVersion,
	GetMergedPublication,
	GetPublication,
	GetPublicationDiff,
	GetPublicationHistory,
	GetPublicationInformationContributors,
	GetPublications,
	GetPublicationSources,
	GetPublicationVersion,
	GetPublicationVersionDiff,
	GetPublicationVersionInformationContributors,
	MergePublications,
	RevertPublicationToVersion,
	UpdatePublication,
} from "@/data/sshoc/api/publication";
import {
	commitDraftPublication,
	createPublication,
	deletePublication,
	deletePublicationVersion,
	getMergedPublication,
	getPublication,
	getPublicationDiff,
	getPublicationHistory,
	getPublicationInformationContributors,
	getPublications,
	getPublicationSources,
	getPublicationVersion,
	getPublicationVersionDiff,
	getPublicationVersionInformationContributors,
	mergePublications,
	revertPublicationToVersion,
	updatePublication,
} from "@/data/sshoc/api/publication";
import { keys as itemKeys } from "@/data/sshoc/hooks/item";
import { useSession } from "@/data/sshoc/lib/useSession";
import { revalidate } from "@/lib/core/app/revalidate";
import { itemRoutes } from "@/lib/core/navigation/item-routes";
import type { InfiniteQueryHookOptions, QueryHookOptions } from "@/lib/core/query/types";

// TODO: This needs some hierarchy, to be able to effectively use React Query's
// query invalidation with partial query key matching.
/** scope */
const publication = "publication";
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
		return [publication, auth ?? {}] as const;
	},
	lists(auth?: AuthData) {
		return [publication, list, auth ?? {}] as const;
	},
	list(params: GetPublications.Params, auth?: AuthData) {
		return [publication, list, params, auth ?? {}] as const;
	},
	listInfinite(params: GetPublications.Params, auth?: AuthData) {
		return [publication, list, infinite, params, auth ?? {}] as const;
	},
	details(auth?: AuthData) {
		return [publication, detail, auth ?? {}] as const;
	},
	detail(params: GetPublication.Params, auth?: AuthData) {
		return [publication, detail, params, auth ?? {}] as const;
	},
	// versions(auth?: AuthData | undefined) {
	//   return [publication, version, auth ?? {}] as const
	// },
	version(params: GetPublicationVersion.Params, auth?: AuthData) {
		return [publication, version, params, auth ?? {}] as const;
	},
	// histories(auth?: AuthData | undefined) {
	//   return [publication, history, auth ?? {}] as const
	// },
	history(params: GetPublicationHistory.Params, auth?: AuthData) {
		return [publication, history, params, auth ?? {}] as const;
	},
	// informationContributors(auth?: AuthData | undefined) {
	//   return [publication, informationContributors, auth ?? {}] as const
	// },
	informationContributors(params: GetPublicationInformationContributors.Params, auth?: AuthData) {
		return [publication, informationContributors, params, auth ?? {}] as const;
	},
	// versionInformationContributors(auth?: AuthData | undefined) {
	//   return [publication, versionInformationContributors, auth ?? {}] as const
	// },
	versionInformationContributors(
		params: GetPublicationVersionInformationContributors.Params,
		auth?: AuthData,
	) {
		return [publication, versionInformationContributors, params, auth ?? {}] as const;
	},
	merged(params: GetMergedPublication.Params, auth?: AuthData) {
		return [publication, merged, params, auth ?? {}] as const;
	},
	sources(params: GetPublicationSources.Params, auth?: AuthData) {
		return [publication, sources, params, auth ?? {}] as const;
	},
	diff(params: GetPublicationDiff.Params, auth?: AuthData) {
		return [publication, diff, params, auth ?? {}] as const;
	},
	diffVersion(params: GetPublicationVersionDiff.Params, auth?: AuthData) {
		return [publication, version, diff, params, auth ?? {}] as const;
	},
};

export function usePublications<TData = GetPublications.Response>(
	params: GetPublications.Params,
	auth?: AuthData,
	options?: QueryHookOptions<GetPublications.Response, Error, TData, ReturnType<typeof keys.list>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.list(params, session),
		queryFn: ({ signal }) => {
			return getPublications(params, session, { signal });
		},
		placeholderData: keepPreviousData,
		...options,
	});
}

export function usePublicationsInfinite<TData = InfiniteData<GetPublications.Response>>(
	params: GetPublications.Params,
	auth?: AuthData,
	options?: InfiniteQueryHookOptions<
		GetPublications.Response,
		Error,
		TData,
		ReturnType<typeof keys.listInfinite>
	>,
) {
	const session = useSession(auth);
	return useInfiniteQuery({
		queryKey: keys.listInfinite(params, session),
		queryFn: ({ signal, pageParam }) => {
			return getPublications({ ...params, page: pageParam }, session, { signal });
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

export function usePublication<TData = GetPublication.Response>(
	params: GetPublication.Params,
	auth?: AuthData,
	options?: QueryHookOptions<GetPublication.Response, Error, TData, ReturnType<typeof keys.detail>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.detail(params, session),
		queryFn: ({ signal }) => {
			return getPublication(params, session, { signal });
		},
		...options,
	});
}

export function usePublicationVersion<TData = GetPublicationVersion.Response>(
	params: GetPublicationVersion.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetPublicationVersion.Response,
		Error,
		TData,
		ReturnType<typeof keys.version>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.version(params, session),
		queryFn: ({ signal }) => {
			return getPublicationVersion(params, session, { signal });
		},
		...options,
	});
}

export function usePublicationHistory<TData = GetPublicationHistory.Response>(
	params: GetPublicationHistory.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetPublicationHistory.Response,
		Error,
		TData,
		ReturnType<typeof keys.history>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.history(params, session),
		queryFn: ({ signal }) => {
			return getPublicationHistory(params, session, { signal });
		},
		...options,
	});
}

export function usePublicationInformationContributors<
	TData = GetPublicationInformationContributors.Response,
>(
	params: GetPublicationInformationContributors.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetPublicationInformationContributors.Response,
		Error,
		TData,
		ReturnType<typeof keys.informationContributors>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.informationContributors(params, session),
		queryFn: ({ signal }) => {
			return getPublicationInformationContributors(params, session, { signal });
		},
		...options,
	});
}

export function usePublicationVersionInformationContributors<
	TData = GetPublicationVersionInformationContributors.Response,
>(
	params: GetPublicationVersionInformationContributors.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetPublicationVersionInformationContributors.Response,
		Error,
		TData,
		ReturnType<typeof keys.versionInformationContributors>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.versionInformationContributors(params, session),
		queryFn: ({ signal }) => {
			return getPublicationVersionInformationContributors(params, session, { signal });
		},
		...options,
	});
}

export function useCreatePublication(
	params: CreatePublication.Params,
	auth?: AuthData,
	options?: UseMutationOptions<CreatePublication.Response, Error, { data: CreatePublication.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: CreatePublication.Body }) => {
			return createPublication(params, data, session);
		},
		...options,
		onSuccess(publication, ...args) {
			const pathname = itemRoutes.ItemPage("publication")({
				persistentId: publication.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			options?.onSuccess?.(publication, ...args);
		},
	});
}

export function useUpdatePublication(
	params: UpdatePublication.Params,
	auth?: AuthData,
	options?: UseMutationOptions<UpdatePublication.Response, Error, { data: UpdatePublication.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: UpdatePublication.Body }) => {
			return updatePublication(params, data, session);
		},
		...options,
		onSuccess(publication, ...args) {
			const pathname = itemRoutes.ItemPage("publication")({
				persistentId: publication.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({
				queryKey: keys.detail({ persistentId: params.persistentId }),
			});
			options?.onSuccess?.(publication, ...args);
		},
	});
}

export function useDeletePublication(
	params: DeletePublication.Params,
	auth?: AuthData,
	options?: UseMutationOptions<DeletePublication.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return deletePublication(params, session);
		},
		...options,
		onSuccess(...args) {
			const pathname = itemRoutes.ItemPage("publication")({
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

export function useDeletePublicationVersion(
	params: DeletePublicationVersion.Params,
	auth?: AuthData,
	options?: UseMutationOptions<DeletePublicationVersion.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return deletePublicationVersion(params, session);
		},
		...options,
		onSuccess(...args) {
			const pathname = itemRoutes.ItemPage("publication")({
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

export function useRevertPublicationToVersion(
	params: RevertPublicationToVersion.Params,
	auth?: AuthData,
	options?: UseMutationOptions<RevertPublicationToVersion.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return revertPublicationToVersion(params, session);
		},
		...options,
		onSuccess(publication, ...args) {
			const pathname = itemRoutes.ItemPage("publication")({
				persistentId: publication.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({
				queryKey: keys.detail({ persistentId: params.persistentId }),
			});
			options?.onSuccess?.(publication, ...args);
		},
	});
}

export const useApprovePublicationVersion = useRevertPublicationToVersion;
export const useRejectPublicationVersion = useDeletePublicationVersion;

export function useCommitDraftPublication(
	params: CommitDraftPublication.Params,
	auth?: AuthData,
	options?: UseMutationOptions<CommitDraftPublication.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return commitDraftPublication(params, session);
		},
		...options,
		onSuccess(publication, ...args) {
			const pathname = itemRoutes.ItemPage("publication")({
				persistentId: publication.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({
				queryKey: keys.detail({ persistentId: params.persistentId }),
			});
			queryClient.invalidateQueries({ queryKey: itemKeys.drafts() });
			options?.onSuccess?.(publication, ...args);
		},
	});
}

export function useMergedPublication<TData = GetMergedPublication.Response>(
	params: GetMergedPublication.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetMergedPublication.Response,
		Error,
		TData,
		ReturnType<typeof keys.merged>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.merged(params, session),
		queryFn: ({ signal }) => {
			return getMergedPublication(params, session, { signal });
		},
		...options,
	});
}

export function useMergePublications(
	params: MergePublications.Params,
	auth?: AuthData,
	options?: UseMutationOptions<MergePublications.Response, Error, { data: MergePublications.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: MergePublications.Body }) => {
			return mergePublications(params, data, session);
		},
		...options,
		onSuccess(publication, ...args) {
			const pathname = itemRoutes.ItemPage("publication")({
				persistentId: publication.persistentId,
			});
			revalidate({ pathname });
			queryClient.invalidateQueries({ queryKey: itemKeys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			options?.onSuccess?.(publication, ...args);
		},
	});
}

export function usePublicationDiff<TData = GetPublicationDiff.Response>(
	params: GetPublicationDiff.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetPublicationDiff.Response,
		Error,
		TData,
		ReturnType<typeof keys.diff>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.diff(params, session),
		queryFn: ({ signal }) => {
			return getPublicationDiff(params, session, { signal });
		},
		...options,
	});
}

export function usePublicationVersionDiff<TData = GetPublicationVersionDiff.Response>(
	params: GetPublicationVersionDiff.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetPublicationVersionDiff.Response,
		Error,
		TData,
		ReturnType<typeof keys.diffVersion>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.diffVersion(params, session),
		queryFn: ({ signal }) => {
			return getPublicationVersionDiff(params, session, { signal });
		},
		...options,
	});
}

export function usePublicationSources<TData = GetPublicationSources.Response>(
	params: GetPublicationSources.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetPublicationSources.Response,
		Error,
		TData,
		ReturnType<typeof keys.sources>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.sources(params, session),
		queryFn: ({ signal }) => {
			return getPublicationSources(params, session, { signal });
		},
		...options,
	});
}
