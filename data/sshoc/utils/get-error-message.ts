import { AbortError, HttpError, NetworkError, TimeoutError } from "@acdh-oeaw/api-client-sshoc";

import { isNonEmptyString } from "@/lib/utils";

/**
 * Returns an error message which can be displayed to users, or `null` when there is none, in which
 * case callers should display a generic message.
 *
 * The messages of request errors thrown by `@acdh-oeaw/api-client-sshoc` include request method
 * and url, so they are not used.
 *
 * TODO: Translate messages, and return more useful messages for other known errors.
 */
export function getErrorMessage(error: unknown): string | null {
	if (HttpError.is(error)) {
		/** Always empty for HTTP/2 responses. */
		return isNonEmptyString(error.response.statusText) ? error.response.statusText : null;
	}

	if (NetworkError.is(error)) {
		return "Could not reach the server.";
	}

	if (TimeoutError.is(error)) {
		return "The request timed out.";
	}

	if (AbortError.is(error)) {
		return null;
	}

	return error instanceof Error && isNonEmptyString(error.message) ? error.message : null;
}
