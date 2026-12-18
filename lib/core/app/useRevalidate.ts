import type { UseMutationOptions, UseMutationResult } from "@tanstack/react-query";
import { useMutation } from "@tanstack/react-query";

import type { Revalidate } from "@/lib/core/app/revalidate";
import { revalidate } from "@/lib/core/app/revalidate";

export function useRevalidate(
	options?: UseMutationOptions<Revalidate.Response, Error, Revalidate.Variables>,
): UseMutationResult<Revalidate.Response, Error, Revalidate.Variables> {
	return useMutation({
		mutationFn: ({ data }: Revalidate.Variables) => {
			return revalidate(data);
		},
		...options,
	});
}
