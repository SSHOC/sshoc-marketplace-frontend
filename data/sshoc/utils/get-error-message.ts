import { HttpError, NetworkError, TimeoutError } from "@acdh-oeaw/api-client-sshoc";

/**
 * Returns an error message which can be displayed to users, or an empty string.
 *
 * The messages of request errors thrown by `@acdh-oeaw/api-client-sshoc` include request method
 * and url, so only the response status text is used.
 */
export function getErrorMessage(error: unknown): string {
	if (HttpError.is(error)) {
		return error.response.statusText;
	}

	if (NetworkError.is(error) || TimeoutError.is(error)) {
		return "";
	}

	return error instanceof Error ? error.message : "";
}
