import { HttpError } from "@acdh-oeaw/api-client-sshoc";

export function isNotFoundError(error: unknown): boolean {
	return HttpError.is(error) && error.response.status === 404;
}
