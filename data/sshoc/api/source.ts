import * as api from "@acdh-oeaw/api-client-sshoc";

import type { AuthData, PaginatedRequest, PaginatedResponse } from "@/data/sshoc/api/common";
import { createConfig } from "@/data/sshoc/lib/client";
import type { AllowedRequestOptions, IsoDateString, UrlString } from "@/data/sshoc/lib/types";
import { sourceInputSchema } from "@/data/sshoc/validation-schemas/source";

export const sourceSortOrders = ["name", "date"] as const;

export type SourceSortOrder = (typeof sourceSortOrders)[number];

export function isSourceSortOrder(sortOrder: string): sortOrder is SourceSortOrder {
	return sourceSortOrders.includes(sortOrder as SourceSortOrder);
}

/** SourceBasicDto */
export interface SourceBase {
	id: number;
	label: string;
	url: UrlString;
	/** Replace `{source-item-id}` with identifier. */
	urlTemplate: UrlString;
}

/** SourceDto */
export interface Source extends SourceBase {
	lastHarvestedDate?: IsoDateString;
}

/** SourceCore */
export interface SourceInput {
	label: string;
	url: UrlString;
	/** Must include `{source-item-id}`. */
	urlTemplate: UrlString;
}

/** SourceId */
export interface SourceRef {
	id: number;
}

export namespace GetSources {
	export type SearchParams = PaginatedRequest<{
		q?: string;
		order?: SourceSortOrder;
	}>;
	export type Params = SearchParams;
	export type Response = PaginatedResponse<{
		sources: Array<Source>;
	}>;
}

export async function getSources(
	params?: GetSources.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetSources.Response> {
	const response = await api.getSources(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetSource {
	export interface PathParams {
		id: number;
	}
	export type Params = PathParams;
	export type Response = Source;
}

export async function getSource(
	params: GetSource.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetSource.Response> {
	const response = await api.getSource(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace CreateSource {
	export type Body = SourceInput;
	export type Response = Source;
}

export async function createSource(
	data: CreateSource.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreateSource.Response> {
	const body = sourceInputSchema.parse(data);
	const response = await api.createSource(createConfig(auth), { body }, requestOptions);

	return response.data;
}

export namespace UpdateSource {
	export interface PathParams {
		id: number;
	}
	export type Params = PathParams;
	export type Body = SourceInput;
	export type Response = Source;
}

export async function updateSource(
	params: UpdateSource.Params,
	data: UpdateSource.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdateSource.Response> {
	const body = sourceInputSchema.parse(data);
	const response = await api.updateSource(createConfig(auth), { ...params, body }, requestOptions);

	return response.data;
}

export namespace DeleteSource {
	export interface PathParams {
		id: number;
	}
	export type Params = PathParams;
	export type Response = void;
}

export async function deleteSource(
	params: DeleteSource.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteSource.Response> {
	await api.deleteSource(createConfig(auth), params, requestOptions);
}
