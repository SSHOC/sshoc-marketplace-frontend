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
	CreateItemComment,
	CreateItemRelation,
	CreateItemRelationKind,
	CreateItemSource,
	DeleteItemComment,
	DeleteItemRelation,
	DeleteItemRelationKind,
	DeleteItemSource,
	GetContributedItems,
	GetDraftItems,
	GetItemCategories,
	GetItemComments,
	GetItemRelationKind,
	GetItemRelations,
	GetItemsBySource,
	GetItemsBySourceItem,
	GetItemSource,
	GetItemSources,
	GetLastItemComments,
	ItemAutocomplete,
	ItemSearch,
	UpdateItemComment,
	UpdateItemRelationKind,
	UpdateItemSource,
} from "@/data/sshoc/api/item";
import {
	autocompleteItems,
	createItemComment,
	createItemRelation,
	createItemRelationKind,
	createItemSource,
	deleteItemComment,
	deleteItemRelation,
	deleteItemRelationKind,
	deleteItemSource,
	getContributedItems,
	getDraftItems,
	getItemCategories,
	getItemComments,
	getItemRelationKind,
	getItemRelations,
	getItemsBySource,
	getItemsBySourceItem,
	getItemSource,
	getItemSources,
	getLastItemComments,
	searchItems,
	updateItemComment,
	updateItemRelationKind,
	updateItemSource,
} from "@/data/sshoc/api/item";
import { useSession } from "@/data/sshoc/lib/useSession";
import type { InfiniteQueryHookOptions, QueryHookOptions } from "@/lib/core/query/types";

/** scope */
const items = "items";
/** kind */
// const list = 'list'
const search = "search";
const infinite = "infinite";
const autocomplete = "autocomplete";
// const detail = 'detail'
const categories = "categories";
const bySource = "bySource";
const bySourceItem = "bySourceItem";
const drafts = "drafts";
const relations = "relations";
const relationKind = "relationKind";
const comments = "comments";
const lastComments = "lastComments";
const source = "source";
const sources = "sources";
const contributedItems = "contributedItems";

export const keys = {
	all(auth?: AuthData) {
		return [items, auth ?? {}] as const;
	},
	// lists(auth?: AuthData | undefined) {
	//   return [items, list, auth ?? {}] as const
	// },
	// list(params, auth?: AuthData | undefined) {
	//   return [items, list, params, auth ?? {}] as const
	// },
	search(params: ItemSearch.Params = {}, auth?: AuthData) {
		return [items, search, params, auth ?? {}] as const;
	},
	searchInfinite(params: ItemSearch.Params, auth?: AuthData) {
		return [items, search, infinite, params, auth ?? {}] as const;
	},
	// details(auth?: AuthData | undefined) {
	//   return [items, detail, auth ?? {}] as const
	// },
	// detail(params, auth?: AuthData | undefined) {
	//   return [items, detail, params, auth ?? {}] as const
	// },
	autocomplete(params: ItemAutocomplete.Params, auth?: AuthData) {
		return [items, autocomplete, params, auth ?? {}] as const;
	},
	categories(auth?: AuthData) {
		return [items, categories, auth ?? {}] as const;
	},
	bySource(params: GetItemsBySource.Params, auth?: AuthData) {
		return [items, bySource, params, auth ?? {}] as const;
	},
	bySourceInfinite(params: GetItemsBySource.Params, auth?: AuthData) {
		return [items, bySource, infinite, params, auth ?? {}] as const;
	},
	bySourceItem(params: GetItemsBySourceItem.Params, auth?: AuthData) {
		return [items, bySourceItem, params, auth ?? {}] as const;
	},
	bySourceItemInfinite(params: GetItemsBySourceItem.Params, auth?: AuthData) {
		return [items, bySourceItem, infinite, params, auth ?? {}] as const;
	},
	drafts(params: GetDraftItems.Params = {}, auth?: AuthData) {
		return [items, drafts, params, auth ?? {}] as const;
	},
	draftsInfinite(params: GetDraftItems.Params, auth?: AuthData) {
		return [items, drafts, infinite, params, auth ?? {}] as const;
	},
	relations(params: GetItemRelations.Params = {}, auth?: AuthData) {
		return [items, relations, params, auth ?? {}] as const;
	},
	relationsInfinite(params: GetItemRelations.Params, auth?: AuthData) {
		return [items, relations, infinite, params, auth ?? {}] as const;
	},
	relationKinds(auth?: AuthData) {
		return [items, relationKind, auth ?? {}] as const;
	},
	relationKind(params: GetItemRelationKind.Params, auth?: AuthData) {
		return [items, relationKind, params, auth ?? {}] as const;
	},
	comments(params: GetItemComments.Params, auth?: AuthData) {
		return [items, comments, params, auth ?? {}] as const;
	},
	lastComments(params: GetLastItemComments.Params, auth?: AuthData) {
		return [items, lastComments, params, auth ?? {}] as const;
	},
	sources(auth?: AuthData) {
		return [items, sources, auth ?? {}] as const;
	},
	source(params: GetItemSource.Params, auth?: AuthData) {
		return [items, source, params, auth ?? {}] as const;
	},
	contributedItems(params: GetContributedItems.Params, auth?: AuthData) {
		return [contributedItems, params, auth ?? {}] as const;
	},
};

export function useItemSearch<TData = ItemSearch.Response>(
	params: ItemSearch.Params,
	auth?: AuthData,
	options?: QueryHookOptions<ItemSearch.Response, Error, TData, ReturnType<typeof keys.search>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.search(params, session),
		queryFn: ({ signal }) => {
			return searchItems(params, session, { signal });
		},
		placeholderData: keepPreviousData,
		...options,
	});
}

export function useItemSearchInfinite<TData = InfiniteData<ItemSearch.Response>>(
	params: ItemSearch.Params,
	auth?: AuthData,
	options?: InfiniteQueryHookOptions<
		ItemSearch.Response,
		Error,
		TData,
		ReturnType<typeof keys.searchInfinite>
	>,
) {
	const session = useSession(auth);
	return useInfiniteQuery({
		queryKey: keys.searchInfinite(params, session),
		queryFn: ({ signal, pageParam }) => {
			return searchItems({ ...params, page: pageParam }, session, { signal });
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

export function useItemAutocomplete<TData = ItemAutocomplete.Response>(
	params: ItemAutocomplete.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		ItemAutocomplete.Response,
		Error,
		TData,
		ReturnType<typeof keys.autocomplete>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.autocomplete(params, session),
		queryFn: ({ signal }) => {
			return autocompleteItems(params, session, { signal });
		},
		enabled: params.q.length > 0,
		placeholderData: keepPreviousData,
		...options,
	});
}

export function useItemCategories<TData = GetItemCategories.Response>(
	auth?: AuthData,
	options?: QueryHookOptions<
		GetItemCategories.Response,
		Error,
		TData,
		ReturnType<typeof keys.categories>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.categories(session),
		queryFn: ({ signal }) => {
			return getItemCategories(session, { signal });
		},
		placeholderData: keepPreviousData,
		staleTime: Infinity,
		...options,
	});
}

export function useItemsBySource<TData = GetItemsBySource.Response>(
	params: GetItemsBySource.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetItemsBySource.Response,
		Error,
		TData,
		ReturnType<typeof keys.bySource>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.bySource(params, session),
		queryFn: ({ signal }) => {
			return getItemsBySource(params, session, { signal });
		},
		placeholderData: keepPreviousData,
		...options,
	});
}

export function useItemsBySourceInfinite<TData = InfiniteData<GetItemsBySource.Response>>(
	params: GetItemsBySource.Params,
	auth?: AuthData,
	options?: InfiniteQueryHookOptions<
		GetItemsBySource.Response,
		Error,
		TData,
		ReturnType<typeof keys.bySourceInfinite>
	>,
) {
	const session = useSession(auth);
	return useInfiniteQuery({
		queryKey: keys.bySourceInfinite(params, session),
		queryFn: ({ signal, pageParam }) => {
			return getItemsBySource({ ...params, page: pageParam }, session, { signal });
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

export function useItemsBySourceItem<TData = GetItemsBySourceItem.Response>(
	params: GetItemsBySourceItem.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetItemsBySourceItem.Response,
		Error,
		TData,
		ReturnType<typeof keys.bySourceItem>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.bySourceItem(params, session),
		queryFn: ({ signal }) => {
			return getItemsBySourceItem(params, session, { signal });
		},
		placeholderData: keepPreviousData,
		...options,
	});
}

export function useItemsBySourceItemInfinite<TData = InfiniteData<GetItemsBySourceItem.Response>>(
	params: GetItemsBySourceItem.Params,
	auth?: AuthData,
	options?: InfiniteQueryHookOptions<
		GetItemsBySourceItem.Response,
		Error,
		TData,
		ReturnType<typeof keys.bySourceItemInfinite>
	>,
) {
	const session = useSession(auth);
	return useInfiniteQuery({
		queryKey: keys.bySourceItemInfinite(params, session),
		queryFn: ({ signal, pageParam }) => {
			return getItemsBySourceItem({ ...params, page: pageParam }, session, { signal });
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

export function useDraftItems<TData = GetDraftItems.Response>(
	params: GetDraftItems.Params,
	auth?: AuthData,
	options?: QueryHookOptions<GetDraftItems.Response, Error, TData, ReturnType<typeof keys.drafts>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.drafts(params, session),
		queryFn: ({ signal }) => {
			return getDraftItems(params, session, { signal });
		},
		placeholderData: keepPreviousData,
		...options,
	});
}

export function useDraftItemsInfinite<TData = InfiniteData<GetDraftItems.Response>>(
	params: GetDraftItems.Params,
	auth?: AuthData,
	options?: InfiniteQueryHookOptions<
		GetDraftItems.Response,
		Error,
		TData,
		ReturnType<typeof keys.draftsInfinite>
	>,
) {
	const session = useSession(auth);
	return useInfiniteQuery({
		queryKey: keys.draftsInfinite(params, session),
		queryFn: ({ signal, pageParam }) => {
			return getDraftItems({ ...params, page: pageParam }, session, { signal });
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

export function useItemRelations<TData = GetItemRelations.Response>(
	params: GetItemRelations.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetItemRelations.Response,
		Error,
		TData,
		ReturnType<typeof keys.relations>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.relations(params, session),
		queryFn: ({ signal }) => {
			return getItemRelations(params, session, { signal });
		},
		placeholderData: keepPreviousData,
		...options,
	});
}

export function useItemRelationsInfinite<TData = InfiniteData<GetItemRelations.Response>>(
	params: GetItemRelations.Params,
	auth?: AuthData,
	options?: InfiniteQueryHookOptions<
		GetItemRelations.Response,
		Error,
		TData,
		ReturnType<typeof keys.relationsInfinite>
	>,
) {
	const session = useSession(auth);
	return useInfiniteQuery({
		queryKey: keys.relationsInfinite(params, session),
		queryFn: ({ signal, pageParam }) => {
			return getItemRelations({ ...params, page: pageParam }, session, { signal });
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

export function useCreateItemRelation(
	params: CreateItemRelation.Params,
	auth?: AuthData,
	options?: UseMutationOptions<
		CreateItemRelation.Response,
		Error,
		{ data: CreateItemRelation.Body }
	>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: CreateItemRelation.Body }) => {
			return createItemRelation(params, data, session);
		},
		...options,
		onSuccess(relation, ...args) {
			queryClient.invalidateQueries({ queryKey: keys.relations() });
			// TODO:
			// queryClient.invalidateQueries(keysByItemCategory[relation.object.category].detail({ persistentId: relation.object.persistentId}))
			// queryClient.invalidateQueries(keysByItemCategory[relation.subject.category].detail({ persistentId: relation.subject.persistentId}))
			options?.onSuccess?.(relation, ...args);
		},
	});
}

export function useDeleteItemRelation(
	params: DeleteItemRelation.Params,
	auth?: AuthData,
	options?: UseMutationOptions<DeleteItemRelation.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return deleteItemRelation(params, session);
		},
		...options,
		onSuccess(relation, ...args) {
			queryClient.invalidateQueries({ queryKey: keys.relations() });
			// TODO:
			// queryClient.invalidateQueries(keysByItemCategory[relation.object.category].detail({ persistentId: relation.object.persistentId}))
			// queryClient.invalidateQueries(keysByItemCategory[relation.subject.category].detail({ persistentId: relation.subject.persistentId}))
			options?.onSuccess?.(relation, ...args);
		},
	});
}

export function useItemRelationKind<TData = GetItemRelationKind.Response>(
	params: GetItemRelationKind.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetItemRelationKind.Response,
		Error,
		TData,
		ReturnType<typeof keys.relationKind>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.relationKind(params, session),
		queryFn: ({ signal }) => {
			return getItemRelationKind(params, session, { signal });
		},
		...options,
	});
}

export function useCreateItemRelationKind(
	auth?: AuthData,
	options?: UseMutationOptions<
		CreateItemRelationKind.Response,
		Error,
		{ data: CreateItemRelationKind.Body }
	>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: CreateItemRelationKind.Body }) => {
			return createItemRelationKind(data, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.relationKinds() });
			options?.onSuccess?.(...args);
		},
	});
}

export function useUpdateItemRelationKind(
	params: UpdateItemRelationKind.Params,
	auth?: AuthData,
	options?: UseMutationOptions<
		UpdateItemRelationKind.Response,
		Error,
		{ data: UpdateItemRelationKind.Body }
	>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: UpdateItemRelationKind.Body }) => {
			return updateItemRelationKind(params, data, session);
		},
		...options,
		onSuccess(kind, ...args) {
			queryClient.invalidateQueries({ queryKey: keys.relationKinds() });
			queryClient.invalidateQueries({ queryKey: keys.relationKind({ code: kind.code }) });
			options?.onSuccess?.(kind, ...args);
		},
	});
}

export function useDeleteItemRelationKind(
	params: DeleteItemRelationKind.Params,
	auth?: AuthData,
	options?: UseMutationOptions<DeleteItemRelationKind.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return deleteItemRelationKind(params, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.relationKinds() });
			queryClient.invalidateQueries({ queryKey: keys.relationKind({ code: params.code }) });
			options?.onSuccess?.(...args);
		},
	});
}

export function useItemComments<TData = GetItemComments.Response>(
	params: GetItemComments.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetItemComments.Response,
		Error,
		TData,
		ReturnType<typeof keys.comments>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.comments(params, session),
		queryFn: ({ signal }) => {
			return getItemComments(params, session, { signal });
		},
		...options,
	});
}

export function useLastItemComments<TData = GetLastItemComments.Response>(
	params: GetLastItemComments.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetLastItemComments.Response,
		Error,
		TData,
		ReturnType<typeof keys.lastComments>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.lastComments(params, session),
		queryFn: ({ signal }) => {
			return getLastItemComments(params, session, { signal });
		},
		...options,
	});
}

export function useCreateItemComment(
	params: CreateItemComment.Params,
	auth?: AuthData,
	options?: UseMutationOptions<CreateItemComment.Response, Error, { data: CreateItemComment.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: CreateItemComment.Body }) => {
			return createItemComment(params, data, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.comments({ itemId: params.itemId }) });
			queryClient.invalidateQueries({ queryKey: keys.lastComments({ itemId: params.itemId }) });
			options?.onSuccess?.(...args);
		},
	});
}

export function useUpdateItemComment(
	params: UpdateItemComment.Params,
	auth?: AuthData,
	options?: UseMutationOptions<UpdateItemComment.Response, Error, { data: UpdateItemComment.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: UpdateItemComment.Body }) => {
			return updateItemComment(params, data, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.comments({ itemId: params.itemId }) });
			queryClient.invalidateQueries({ queryKey: keys.lastComments({ itemId: params.itemId }) });
			options?.onSuccess?.(...args);
		},
	});
}

export function useDeleteItemComment(
	params: DeleteItemComment.Params,
	auth?: AuthData,
	options?: UseMutationOptions<DeleteItemComment.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return deleteItemComment(params, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.comments({ itemId: params.itemId }) });
			queryClient.invalidateQueries({ queryKey: keys.lastComments({ itemId: params.itemId }) });
			options?.onSuccess?.(...args);
		},
	});
}

export function useItemSources<TData = GetItemSources.Response>(
	auth?: AuthData,
	options?: QueryHookOptions<
		GetItemSources.Response,
		Error,
		TData,
		ReturnType<typeof keys.sources>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.sources(session),
		queryFn: ({ signal }) => {
			return getItemSources(session, { signal });
		},
		...options,
	});
}

export function useItemSource<TData = GetItemSource.Response>(
	params: GetItemSource.Params,
	auth?: AuthData,
	options?: QueryHookOptions<GetItemSource.Response, Error, TData, ReturnType<typeof keys.source>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.source(params, session),
		queryFn: ({ signal }) => {
			return getItemSource(params, session, { signal });
		},
		...options,
	});
}

export function useCreateItemSource(
	auth?: AuthData,
	options?: UseMutationOptions<CreateItemSource.Response, Error, { data: CreateItemSource.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: CreateItemSource.Body }) => {
			return createItemSource(data, session);
		},
		...options,
		onSuccess(source, ...args) {
			queryClient.invalidateQueries({ queryKey: keys.sources() });
			queryClient.invalidateQueries({ queryKey: keys.source({ code: source.code }) });
			options?.onSuccess?.(source, ...args);
		},
	});
}

export function useUpdateItemSource(
	params: UpdateItemSource.Params,
	auth?: AuthData,
	options?: UseMutationOptions<UpdateItemSource.Response, Error, { data: UpdateItemSource.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: UpdateItemSource.Body }) => {
			return updateItemSource(params, data, session);
		},
		...options,
		onSuccess(source, ...args) {
			queryClient.invalidateQueries({ queryKey: keys.sources() });
			queryClient.invalidateQueries({ queryKey: keys.source({ code: source.code }) });
			options?.onSuccess?.(source, ...args);
		},
	});
}

export function useDeleteItemSource(
	params: DeleteItemSource.Params,
	auth?: AuthData,
	options?: UseMutationOptions<DeleteItemSource.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return deleteItemSource(params, session);
		},
		...options,
		onSuccess(source, ...args) {
			queryClient.invalidateQueries({ queryKey: keys.sources() });
			queryClient.invalidateQueries({ queryKey: keys.source({ code: params.code }) });
			options?.onSuccess?.(source, ...args);
		},
	});
}

export function useContributedItems<TData = GetContributedItems.Response>(
	params: GetContributedItems.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetContributedItems.Response,
		Error,
		TData,
		ReturnType<typeof keys.contributedItems>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.contributedItems(params, auth),
		queryFn: ({ signal }) => {
			return getContributedItems(params, session, { signal });
		},
		...options,
	});
}
