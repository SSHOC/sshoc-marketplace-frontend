import type {
	InfiniteData,
	Mutation,
	MutationMeta,
	Query,
	QueryKey,
	QueryMeta,
	UseInfiniteQueryOptions,
	UseQueryOptions,
} from "@tanstack/react-query";

/** Options callers can pass to query hooks, which provide the query key and query function. */
export type QueryHookOptions<
	TQueryFnData,
	TError = Error,
	TData = TQueryFnData,
	TQueryKey extends QueryKey = QueryKey,
> = Omit<UseQueryOptions<TQueryFnData, TError, TData, TQueryKey>, "queryFn" | "queryKey">;

/** Options callers can pass to infinite query hooks, which also provide pagination. */
export type InfiniteQueryHookOptions<
	TQueryFnData,
	TError = Error,
	TData = InfiniteData<TQueryFnData>,
	TQueryKey extends QueryKey = QueryKey,
> = Omit<
	UseInfiniteQueryOptions<TQueryFnData, TError, TData, TQueryKey, number | undefined>,
	"getNextPageParam" | "initialPageParam" | "queryFn" | "queryKey"
>;

export interface DefaultErrorMessageMap {
	query: {
		error: string;
	};
	mutation: {
		mutate: string;
		error: string;
		success: string;
	};
}

export interface QueryMetadata<TData = unknown, TError = unknown> extends QueryMeta {
	messages?: {
		error?: (error: TError, query: Query<TData, TError, TData>) => string | false | undefined;
	};
}

export interface MutationMetadata<
	TData = unknown,
	TError = unknown,
	TVariables = unknown,
	TContext = unknown,
> extends MutationMeta {
	messages?: {
		error?: (
			error: TError,
			variables: TVariables,
			context: TContext,
			mutation: Mutation<TData, TError, TVariables, TContext>,
		) => string | false | undefined;
		success?: (
			data: TData,
			variables: TVariables,
			context: TContext,
			mutation: Mutation<TData, TError, TVariables, TContext>,
		) => string | false | undefined;
		mutate?: (
			variables: TVariables,
			mutation: Mutation<TData, TError, TVariables, TContext>,
		) => string | false | undefined;
	};
}
