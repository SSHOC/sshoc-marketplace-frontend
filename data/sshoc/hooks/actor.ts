import type { InfiniteData, UseMutationOptions } from "@tanstack/react-query";
import {
	keepPreviousData,
	useInfiniteQuery,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";

import type {
	CreateActor,
	CreateActorRole,
	CreateActorSource,
	DeleteActor,
	DeleteActorRole,
	DeleteActorSource,
	GetActor,
	GetActorHistory,
	GetActorRole,
	GetActorRoles,
	GetActors,
	GetActorSource,
	GetActorSources,
	MergeActors,
	SearchActors,
	UpdateActor,
	UpdateActorRole,
	UpdateActorSource,
} from "@/data/sshoc/api/actor";
import {
	createActor,
	createActorRole,
	createActorSource,
	deleteActor,
	deleteActorRole,
	deleteActorSource,
	getActor,
	getActorHistory,
	getActorRole,
	getActorRoles,
	getActors,
	getActorSource,
	getActorSources,
	mergeActors,
	searchActors,
	updateActor,
	updateActorRole,
	updateActorSource,
} from "@/data/sshoc/api/actor";
import type { AuthData } from "@/data/sshoc/api/common";
import { useSession } from "@/data/sshoc/lib/useSession";
import type { InfiniteQueryHookOptions, QueryHookOptions } from "@/lib/core/query/types";

/** scope */
const actor = "actor";
const source = "actor-source";
const role = "actor-role";
/** kind */
const list = "list";
const detail = "detail";
const history = "history";
const search = "search";
const infinite = "infinite";

export const keys = {
	all(auth?: AuthData) {
		return [actor, auth ?? {}] as const;
	},
	lists(auth?: AuthData) {
		return [actor, list, auth ?? {}] as const;
	},
	list(params: GetActors.Params, auth?: AuthData) {
		return [actor, list, params, auth ?? {}] as const;
	},
	listInfinite(params: GetActors.Params, auth?: AuthData) {
		return [actor, list, infinite, params, auth ?? {}] as const;
	},
	details(auth?: AuthData) {
		return [actor, detail, auth ?? {}] as const;
	},
	detail(params: GetActor.Params, auth?: AuthData) {
		return [actor, detail, params, auth ?? {}] as const;
	},
	history(params: GetActorHistory.Params, auth?: AuthData) {
		return [actor, history, params, auth ?? {}] as const;
	},
	search(params: SearchActors.Params = {}, auth?: AuthData) {
		return [actor, search, params, auth ?? {}] as const;
	},
	searchInfinite(params: SearchActors.Params, auth?: AuthData) {
		return [actor, search, infinite, params, auth ?? {}] as const;
	},
	source: {
		all(auth?: AuthData) {
			return [source, auth ?? {}] as const;
		},
		lists(auth?: AuthData) {
			return [source, list, auth ?? {}] as const;
		},
		list(auth?: AuthData) {
			return [source, list, auth ?? {}] as const;
		},
		details(auth?: AuthData) {
			return [source, detail, auth ?? {}] as const;
		},
		detail(params: GetActorSource.Params, auth?: AuthData) {
			return [source, detail, params, auth ?? {}] as const;
		},
	},
	role: {
		all(auth?: AuthData) {
			return [role, auth ?? {}] as const;
		},
		lists(auth?: AuthData) {
			return [role, list, auth ?? {}] as const;
		},
		list(auth?: AuthData) {
			return [role, list, auth ?? {}] as const;
		},
		details(auth?: AuthData) {
			return [role, detail, auth ?? {}] as const;
		},
		detail(params: GetActorRole.Params, auth?: AuthData) {
			return [role, detail, params, auth ?? {}] as const;
		},
	},
};

export function useActors<TData = GetActors.Response>(
	params: GetActors.Params,
	auth?: AuthData,
	options?: QueryHookOptions<GetActors.Response, Error, TData, ReturnType<typeof keys.list>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.list(params, session),
		queryFn: ({ signal }) => {
			return getActors(params, session, { signal });
		},
		placeholderData: keepPreviousData,
		...options,
	});
}

export function useActorsInfinite<TData = InfiniteData<GetActors.Response>>(
	params: GetActors.Params,
	auth?: AuthData,
	options?: InfiniteQueryHookOptions<
		GetActors.Response,
		Error,
		TData,
		ReturnType<typeof keys.listInfinite>
	>,
) {
	const session = useSession(auth);
	return useInfiniteQuery({
		queryKey: keys.listInfinite(params, session),
		queryFn: ({ signal, pageParam }) => {
			return getActors({ ...params, page: pageParam }, session, { signal });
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

export function useActor<TData = GetActor.Response>(
	params: GetActor.Params,
	auth?: AuthData,
	options?: QueryHookOptions<GetActor.Response, Error, TData, ReturnType<typeof keys.detail>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.detail(params, session),
		queryFn: ({ signal }) => {
			return getActor(params, session, { signal });
		},
		...options,
	});
}

export function useCreateActor(
	auth?: AuthData,
	options?: UseMutationOptions<CreateActor.Response, Error, { data: CreateActor.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: CreateActor.Body }) => {
			return createActor(data, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			options?.onSuccess?.(...args);
		},
	});
}

export function useUpdateActor(
	params: UpdateActor.Params,
	auth?: AuthData,
	options?: UseMutationOptions<UpdateActor.Response, Error, { data: UpdateActor.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: UpdateActor.Body }) => {
			return updateActor(params, data, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({ queryKey: keys.detail({ id: params.id }) });
			options?.onSuccess?.(...args);
		},
	});
}

export function useDeleteActor(
	params: DeleteActor.Params,
	auth?: AuthData,
	options?: UseMutationOptions<DeleteActor.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return deleteActor(params, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({ queryKey: keys.detail({ id: params.id }) });
			options?.onSuccess?.(...args);
		},
	});
}

export function useMergeActors(
	params: MergeActors.Params,
	auth?: AuthData,
	options?: UseMutationOptions<MergeActors.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return mergeActors(params, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.search() });
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({ queryKey: keys.detail({ id: params.id }) });
			options?.onSuccess?.(...args);
		},
	});
}

export function useActorHistory<TData = GetActorHistory.Response>(
	params: GetActorHistory.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetActorHistory.Response,
		Error,
		TData,
		ReturnType<typeof keys.history>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.history(params, session),
		queryFn: ({ signal }) => {
			return getActorHistory(params, session, { signal });
		},
		...options,
	});
}

export function useActorSearch<TData = SearchActors.Response>(
	params: SearchActors.Params,
	auth?: AuthData,
	options?: QueryHookOptions<SearchActors.Response, Error, TData, ReturnType<typeof keys.search>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.search(params, session),
		queryFn: ({ signal }) => {
			return searchActors(params, session, { signal });
		},
		placeholderData: keepPreviousData,
		...options,
	});
}

export function useActorSearchInfinite<TData = InfiniteData<SearchActors.Response>>(
	params: SearchActors.Params,
	auth?: AuthData,
	options?: InfiniteQueryHookOptions<
		SearchActors.Response,
		Error,
		TData,
		ReturnType<typeof keys.searchInfinite>
	>,
) {
	const session = useSession(auth);
	return useInfiniteQuery({
		queryKey: keys.searchInfinite(params, session),
		queryFn: ({ signal, pageParam }) => {
			return searchActors({ ...params, page: pageParam }, session, { signal });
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

export function useActorSources<TData = GetActorSources.Response>(
	auth?: AuthData,
	options?: QueryHookOptions<
		GetActorSources.Response,
		Error,
		TData,
		ReturnType<typeof keys.source.list>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.source.list(session),
		queryFn: ({ signal }) => {
			return getActorSources(session, { signal });
		},
		...options,
	});
}

export function useActorSource<TData = GetActorSource.Response>(
	params: GetActorSource.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetActorSource.Response,
		Error,
		TData,
		ReturnType<typeof keys.source.detail>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.source.detail(params, session),
		queryFn: ({ signal }) => {
			return getActorSource(params, session, { signal });
		},
		...options,
	});
}

export function useCreateActorSource(
	auth?: AuthData,
	options?: UseMutationOptions<CreateActorSource.Response, Error, { data: CreateActorSource.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: CreateActorSource.Body }) => {
			return createActorSource(data, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.source.lists() });
			options?.onSuccess?.(...args);
		},
	});
}

export function useUpdateActorSource(
	params: UpdateActorSource.Params,
	auth?: AuthData,
	options?: UseMutationOptions<UpdateActorSource.Response, Error, { data: UpdateActorSource.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: UpdateActorSource.Body }) => {
			return updateActorSource(params, data, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.source.lists() });
			queryClient.invalidateQueries({ queryKey: keys.source.detail({ code: params.code }) });
			options?.onSuccess?.(...args);
		},
	});
}

export function useDeleteActorSource(
	params: DeleteActorSource.Params,
	auth?: AuthData,
	options?: UseMutationOptions<DeleteActorSource.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return deleteActorSource(params, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.source.lists() });
			queryClient.invalidateQueries({ queryKey: keys.source.detail({ code: params.code }) });
			options?.onSuccess?.(...args);
		},
	});
}

export function useActorRoles<TData = GetActorRoles.Response>(
	auth?: AuthData,
	options?: QueryHookOptions<
		GetActorRoles.Response,
		Error,
		TData,
		ReturnType<typeof keys.role.list>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.role.list(session),
		queryFn: ({ signal }) => {
			return getActorRoles(session, { signal });
		},
		...options,
	});
}

export function useActorRole<TData = GetActorRole.Response>(
	params: GetActorRole.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetActorRole.Response,
		Error,
		TData,
		ReturnType<typeof keys.role.detail>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.role.detail(params, session),
		queryFn: ({ signal }) => {
			return getActorRole(params, session, { signal });
		},
		...options,
	});
}

export function useCreateActorRole(
	auth?: AuthData,
	options?: UseMutationOptions<CreateActorRole.Response, Error, { data: CreateActorRole.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: CreateActorRole.Body }) => {
			return createActorRole(data, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.role.lists() });
			options?.onSuccess?.(...args);
		},
	});
}

export function useUpdateActorRole(
	params: UpdateActorRole.Params,
	auth?: AuthData,
	options?: UseMutationOptions<UpdateActorRole.Response, Error, { data: UpdateActorRole.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: UpdateActorRole.Body }) => {
			return updateActorRole(params, data, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.role.lists() });
			queryClient.invalidateQueries({ queryKey: keys.role.detail({ code: params.code }) });
			options?.onSuccess?.(...args);
		},
	});
}

export function useDeleteActorRole(
	params: DeleteActorRole.Params,
	auth?: AuthData,
	options?: UseMutationOptions<DeleteActorRole.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return deleteActorRole(params, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.role.lists() });
			queryClient.invalidateQueries({ queryKey: keys.role.detail({ code: params.code }) });
			options?.onSuccess?.(...args);
		},
	});
}
