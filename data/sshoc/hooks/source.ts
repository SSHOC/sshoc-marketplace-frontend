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
	CreateSource,
	DeleteSource,
	GetSource,
	GetSources,
	UpdateSource,
} from "@/data/sshoc/api/source";
import {
	createSource,
	deleteSource,
	getSource,
	getSources,
	updateSource,
} from "@/data/sshoc/api/source";
import { useSession } from "@/data/sshoc/lib/useSession";
import type { InfiniteQueryHookOptions, QueryHookOptions } from "@/lib/core/query/types";

/** scope */
const source = "source";
/** kind */
const list = "list";
const detail = "detail";
const infinite = "infinite";

export const keys = {
	all(auth?: AuthData) {
		return [source, auth ?? {}] as const;
	},
	lists(auth?: AuthData) {
		return [source, list, auth ?? {}] as const;
	},
	list(params: GetSources.Params, auth?: AuthData) {
		return [source, list, params, auth ?? {}] as const;
	},
	listInfinite(params: GetSources.Params, auth?: AuthData) {
		return [source, list, infinite, params, auth ?? {}] as const;
	},
	details(auth?: AuthData) {
		return [source, detail, auth ?? {}] as const;
	},
	detail(params: GetSource.Params, auth?: AuthData) {
		return [source, detail, params, auth ?? {}] as const;
	},
};

export function useSources<TData = GetSources.Response>(
	params: GetSources.Params,
	auth?: AuthData,
	options?: QueryHookOptions<GetSources.Response, Error, TData, ReturnType<typeof keys.list>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.list(params, session),
		queryFn: ({ signal }) => {
			return getSources(params, session, { signal });
		},
		placeholderData: keepPreviousData,
		...options,
	});
}

export function useSourcesInfinite<TData = InfiniteData<GetSources.Response>>(
	params: GetSources.Params,
	auth?: AuthData,
	options?: InfiniteQueryHookOptions<
		GetSources.Response,
		Error,
		TData,
		ReturnType<typeof keys.listInfinite>
	>,
) {
	const session = useSession(auth);
	return useInfiniteQuery({
		queryKey: keys.listInfinite(params, session),
		queryFn: ({ signal, pageParam }) => {
			return getSources({ ...params, page: pageParam }, session, { signal });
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

export function useSource<TData = GetSource.Response>(
	params: GetSource.Params,
	auth?: AuthData,
	options?: QueryHookOptions<GetSource.Response, Error, TData, ReturnType<typeof keys.detail>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.detail(params, session),
		queryFn: ({ signal }) => {
			return getSource(params, session, { signal });
		},
		...options,
	});
}

export function useCreateSource(
	auth?: AuthData,
	options?: UseMutationOptions<CreateSource.Response, Error, { data: CreateSource.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: CreateSource.Body }) => {
			return createSource(data, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			options?.onSuccess?.(...args);
		},
	});
}

export function useUpdateSource(
	params: UpdateSource.Params,
	auth?: AuthData,
	options?: UseMutationOptions<UpdateSource.Response, Error, { data: UpdateSource.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: UpdateSource.Body }) => {
			return updateSource(params, data, session);
		},
		...options,
		onSuccess(source, ...args) {
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({ queryKey: keys.detail({ id: source.id }) });
			options?.onSuccess?.(source, ...args);
		},
	});
}

export function useDeleteSource(
	params: DeleteSource.Params,
	auth?: AuthData,
	options?: UseMutationOptions<DeleteSource.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return deleteSource(params, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({ queryKey: keys.detail({ id: params.id }) });
			options?.onSuccess?.(...args);
		},
	});
}
