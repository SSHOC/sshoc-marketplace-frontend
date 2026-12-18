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
	CreatePropertyType,
	DeletePropertyType,
	GetPropertyType,
	GetPropertyTypes,
	ReorderPropertyTypes,
	UpdatePropertyType,
} from "@/data/sshoc/api/property";
import {
	createPropertyType,
	deletePropertyType,
	getPropertyType,
	getPropertyTypes,
	reorderPropertyTypes,
	updatePropertyType,
} from "@/data/sshoc/api/property";
import { useSession } from "@/data/sshoc/lib/useSession";
import type { InfiniteQueryHookOptions, QueryHookOptions } from "@/lib/core/query/types";

/** scope */
const propertyType = "property-type";
/** kind */
const list = "list";
const detail = "detail";
const infinite = "infinite";

export const keys = {
	all(auth?: AuthData) {
		return [propertyType, auth ?? {}] as const;
	},
	lists(auth?: AuthData) {
		return [propertyType, list, auth ?? {}] as const;
	},
	list(params: GetPropertyTypes.Params, auth?: AuthData) {
		return [propertyType, list, params, auth ?? {}] as const;
	},
	listInfinite(params: GetPropertyTypes.Params, auth?: AuthData) {
		return [propertyType, list, infinite, params, auth ?? {}] as const;
	},
	details(auth?: AuthData) {
		return [propertyType, detail, auth ?? {}] as const;
	},
	detail(params: GetPropertyType.Params, auth?: AuthData) {
		return [propertyType, detail, params, auth ?? {}] as const;
	},
};

export function usePropertyTypes<TData = GetPropertyTypes.Response>(
	params: GetPropertyTypes.Params,
	auth?: AuthData,
	options?: QueryHookOptions<GetPropertyTypes.Response, Error, TData, ReturnType<typeof keys.list>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.list(params, session),
		queryFn: ({ signal }) => {
			return getPropertyTypes(params, session, { signal });
		},
		placeholderData: keepPreviousData,
		...options,
	});
}

export function usePropertyTypesInfinite<TData = InfiniteData<GetPropertyTypes.Response>>(
	params: GetPropertyTypes.Params,
	auth?: AuthData,
	options?: InfiniteQueryHookOptions<
		GetPropertyTypes.Response,
		Error,
		TData,
		ReturnType<typeof keys.listInfinite>
	>,
) {
	const session = useSession(auth);
	return useInfiniteQuery({
		queryKey: keys.listInfinite(params, session),
		queryFn: ({ signal, pageParam }) => {
			return getPropertyTypes({ ...params, page: pageParam }, session, { signal });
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

export function usePropertyType<TData = GetPropertyType.Response>(
	params: GetPropertyType.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetPropertyType.Response,
		Error,
		TData,
		ReturnType<typeof keys.detail>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.detail(params, session),
		queryFn: ({ signal }) => {
			return getPropertyType(params, session, { signal });
		},
		...options,
	});
}

export function useCreatePropertyType(
	auth?: AuthData,
	options?: UseMutationOptions<
		CreatePropertyType.Response,
		Error,
		{ data: CreatePropertyType.Body }
	>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: CreatePropertyType.Body }) => {
			return createPropertyType(data, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			options?.onSuccess?.(...args);
		},
	});
}

export function useUpdatePropertyType(
	params: UpdatePropertyType.Params,
	auth?: AuthData,
	options?: UseMutationOptions<
		UpdatePropertyType.Response,
		Error,
		{ data: UpdatePropertyType.Body }
	>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: UpdatePropertyType.Body }) => {
			return updatePropertyType(params, data, session);
		},
		...options,
		onSuccess(propertyType, ...args) {
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({ queryKey: keys.detail({ code: propertyType.code }) });
			options?.onSuccess?.(propertyType, ...args);
		},
	});
}

export function useDeletePropertyType(
	params: DeletePropertyType.Params,
	auth?: AuthData,
	options?: UseMutationOptions<DeletePropertyType.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return deletePropertyType(params, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({ queryKey: keys.detail({ code: params.code }) });
			options?.onSuccess?.(...args);
		},
	});
}

export function useReorderPropertyTypes(
	auth?: AuthData,
	options?: UseMutationOptions<
		ReorderPropertyTypes.Response,
		Error,
		{ data: ReorderPropertyTypes.Body }
	>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: ReorderPropertyTypes.Body }) => {
			return reorderPropertyTypes(data, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			options?.onSuccess?.(...args);
		},
	});
}
