import { HttpError } from "@acdh-oeaw/api-client-sshoc";
import { useQuery } from "@tanstack/react-query";

import type { GetCurrentUser } from "@/data/sshoc/api/auth";
import { getCurrentUser } from "@/data/sshoc/api/auth";
import type { AuthData } from "@/data/sshoc/api/common";
import { useSession } from "@/data/sshoc/lib/useSession";
import { useAuth } from "@/lib/core/auth/useAuth";
import type { QueryHookOptions } from "@/lib/core/query/types";

/** scope */
const authentication = "authentication";
/** kind */
const user = "user";

export const keys = {
	all(auth?: AuthData) {
		return [authentication, auth ?? {}] as const;
	},
	user(auth?: AuthData) {
		return [authentication, user, auth ?? {}] as const;
	},
};

export function useCurrentUser<TData = GetCurrentUser.Response>(
	auth?: AuthData,
	options?: QueryHookOptions<GetCurrentUser.Response, Error, TData, ReturnType<typeof keys.user>>,
) {
	const { isSignedIn, signOut } = useAuth();
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.user(session),
		async queryFn({ signal }) {
			try {
				return await getCurrentUser(session, { signal });
			} catch (error) {
				/**
				 * We might have a non-expired token in local storage (that's why we are signed in),
				 * but the server may have been restarted. In this case, sign out to clear the stored token.
				 *
				 * This cannot be an effect, because the error would be thrown to the error boundary first.
				 */
				if (HttpError.is(error) && error.response.status === 403) {
					signOut();
				}
				throw error;
			}
		},
		enabled: isSignedIn,
		...options,
	});
}
