import { request } from "@acdh-oeaw/lib";
import type { UseMutationOptions } from "@tanstack/react-query";
import { useMutation } from "@tanstack/react-query";

import { createSiteUrl } from "@/lib/utils";

export interface ContactFormData {
	email: string;
	subject: string;
	message: string;
}

export namespace SubmitContactForm {
	export type Body = ContactFormData;
	export interface Variables {
		data: Body;
	}
	export type Response = void;
}

export async function submitContactForm(
	data: SubmitContactForm.Body,
	requestOptions?: { signal?: AbortSignal | null | undefined },
): Promise<SubmitContactForm.Response> {
	const url = createSiteUrl({ pathname: "/api/contact" });

	const { error } = await request(url, {
		...requestOptions,
		method: "post",
		body: { ...data },
		responseType: "void",
		timeout: false,
	});
	if (error != null) throw error;
}

export function useSubmitContactForm(
	options?: UseMutationOptions<SubmitContactForm.Response, Error, SubmitContactForm.Variables>,
) {
	return useMutation({
		mutationFn: ({ data }: SubmitContactForm.Variables) => {
			return submitContactForm(data);
		}, // Submit failures belong to the form, so the message survives and the user can retry.
		throwOnError: false,
		...options,
	});
}
