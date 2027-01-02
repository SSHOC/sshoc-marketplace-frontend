import { createUrl, request } from "@acdh-oeaw/lib";

import { baseUrl } from "@/config/site.config";

export namespace Revalidate {
	export interface Body {
		pathname: string;
	}
	export interface Variables {
		data: Body;
	}
	export type Response = void;
}

export async function revalidate(data: Revalidate.Body): Promise<Revalidate.Response> {
	const url = createUrl({ pathname: "/api/revalidate", baseUrl });

	const { error } = await request(url, {
		method: "put",
		body: { ...data },
		responseType: "void",
		timeout: false,
	});
	if (error != null) throw error;

	listeners.forEach((listener) => {
		listener();
	});
}

const listeners = new Set<() => void>();

/** Calls the listener after a page has been updated on the server. Returns a cleanup function. */
export function subscribeToRevalidation(listener: () => void): () => void {
	listeners.add(listener);

	return () => {
		listeners.delete(listener);
	};
}
