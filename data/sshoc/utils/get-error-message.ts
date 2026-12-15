import { AbortError, HttpError, NetworkError, TimeoutError } from "@acdh-oeaw/api-client-sshoc";

import { isNonEmptyString } from "@/lib/utils";

/**
 * Returns an error message which can be displayed to users, or `null` when there is none, in which
 * case callers should display a generic message.
 *
 * The messages of request errors thrown by `@acdh-oeaw/api-client-sshoc` include request method
 * and url, so only the response status text is used.
 *
 * TODO: Return more useful (translated) messages for known errors, e.g. when the server cannot be
 * reached (`NetworkError`), or a request timed out (`TimeoutError`).
 */
export function getErrorMessage(error: unknown): string | null {
	if (HttpError.is(error)) {
		/** Always empty for HTTP/2 responses. */
		return isNonEmptyString(error.response.statusText) ? error.response.statusText : null;
	}

	if (AbortError.is(error) || NetworkError.is(error) || TimeoutError.is(error)) {
		return null;
	}

	return error instanceof Error && isNonEmptyString(error.message) ? error.message : null;
}
