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
	CreateUser,
	GetUser,
	GetUsers,
	UpdateUserDisplayName,
	UpdateUserPassword,
	UpdateUserRole,
	UpdateUserStatus,
} from "@/data/sshoc/api/user";
import {
	createUser,
	getUser,
	getUsers,
	updateUserDisplayName,
	updateUserPassword,
	updateUserRole,
	updateUserStatus,
} from "@/data/sshoc/api/user";
import { useSession } from "@/data/sshoc/lib/useSession";
import type { InfiniteQueryHookOptions, QueryHookOptions } from "@/lib/core/query/types";

/** scope */
const user = "user";
/** kind */
const list = "list";
const detail = "detail";
const infinite = "infinite";

export const keys = {
	all(auth?: AuthData) {
		return [user, auth ?? {}] as const;
	},
	lists(auth?: AuthData) {
		return [user, list, auth ?? {}] as const;
	},
	list(params: GetUsers.Params, auth?: AuthData) {
		return [user, list, params, auth ?? {}] as const;
	},
	listInfinite(params: GetUsers.Params, auth?: AuthData) {
		return [user, list, infinite, params, auth ?? {}] as const;
	},
	details(auth?: AuthData) {
		return [user, detail, auth ?? {}] as const;
	},
	detail(params: GetUser.Params, auth?: AuthData) {
		return [user, detail, params, auth ?? {}] as const;
	},
};

export function useUsers<TData = GetUsers.Response>(
	params: GetUsers.Params,
	auth?: AuthData,
	options?: QueryHookOptions<GetUsers.Response, Error, TData, ReturnType<typeof keys.list>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.list(params, session),
		queryFn: ({ signal }) => {
			return getUsers(params, session, { signal });
		},
		placeholderData: keepPreviousData,
		...options,
	});
}

export function useUsersInfinite<TData = InfiniteData<GetUsers.Response>>(
	params: GetUsers.Params,
	auth?: AuthData,
	options?: InfiniteQueryHookOptions<
		GetUsers.Response,
		Error,
		TData,
		ReturnType<typeof keys.listInfinite>
	>,
) {
	const session = useSession(auth);
	return useInfiniteQuery({
		queryKey: keys.listInfinite(params, session),
		queryFn: ({ signal, pageParam }) => {
			return getUsers({ ...params, page: pageParam }, session, { signal });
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

export function useUser<TData = GetUser.Response>(
	params: GetUser.Params,
	auth?: AuthData,
	options?: QueryHookOptions<GetUser.Response, Error, TData, ReturnType<typeof keys.detail>>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.detail(params, session),
		queryFn: ({ signal }) => {
			return getUser(params, session, { signal });
		},
		...options,
	});
}

export namespace UseCreateUser {
	export interface Variables {
		data: CreateUser.Body;
	}
}

export function useCreateUser(
	auth?: AuthData,
	options?: UseMutationOptions<CreateUser.Response, Error, UseCreateUser.Variables>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: UseCreateUser.Variables) => {
			return createUser(data, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			options?.onSuccess?.(...args);
		},
	});
}

export namespace UseUpdateUserDisplayName {
	export type Variables = Partial<UpdateUserDisplayName.Params> & {
		data: UpdateUserDisplayName.Body;
	};
}

export function useUpdateUserDisplayName(
	params: UpdateUserDisplayName.Params,
	auth?: AuthData,
	options?: UseMutationOptions<
		UpdateUserDisplayName.Response,
		Error,
		UseUpdateUserDisplayName.Variables
	>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data, ...parameters }: UseUpdateUserDisplayName.Variables) => {
			return updateUserDisplayName({ ...params, ...parameters }, data, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({ queryKey: keys.detail({ id: params.id }) });
			options?.onSuccess?.(...args);
		},
	});
}

export namespace UseUpdateUserPassword {
	export type Variables = Partial<UpdateUserPassword.Params> & { data: UpdateUserPassword.Body };
}

export function useUpdateUserPassword(
	params: UpdateUserPassword.Params,
	auth?: AuthData,
	options?: UseMutationOptions<UpdateUserPassword.Response, Error, UseUpdateUserPassword.Variables>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data, ...parameters }: UseUpdateUserPassword.Variables) => {
			return updateUserPassword({ ...params, ...parameters }, data, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({ queryKey: keys.detail({ id: params.id }) });
			options?.onSuccess?.(...args);
		},
	});
}

export namespace UseUpdateUserRole {
	export type Variables = Partial<UpdateUserRole.Params>;
}

export function useUpdateUserRole(
	params: UpdateUserRole.Params,
	auth?: AuthData,
	options?: UseMutationOptions<UpdateUserRole.Response, Error, UseUpdateUserRole.Variables>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ ...parameters }: UseUpdateUserRole.Variables) => {
			return updateUserRole({ ...params, ...parameters }, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({ queryKey: keys.detail({ id: params.id }) });
			options?.onSuccess?.(...args);
		},
	});
}

export namespace UseUpdateUserStatus {
	export type Variables = Partial<UpdateUserStatus.Params>;
}

export function useUpdateUserStatus(
	params: UpdateUserStatus.Params,
	auth?: AuthData,
	options?: UseMutationOptions<UpdateUserStatus.Response, Error, UseUpdateUserStatus.Variables>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: async ({ ...parameters }: UseUpdateUserStatus.Variables) => {
			return updateUserStatus({ ...params, ...parameters }, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.lists() });
			queryClient.invalidateQueries({ queryKey: keys.detail({ id: params.id }) });
			options?.onSuccess?.(...args);
		},
	});
}
