import * as api from "@acdh-oeaw/api-client-sshoc";

import type { AuthData, PaginatedRequest, PaginatedResponse } from "@/data/sshoc/api/common";
import type { ItemBase, ItemBaseInput, ItemHistoryEntry, ItemsDiff } from "@/data/sshoc/api/item";
import type { Source } from "@/data/sshoc/api/source";
import type { User } from "@/data/sshoc/api/user";
import { createConfig } from "@/data/sshoc/lib/client";
import type { AllowedRequestOptions, IsoDateString } from "@/data/sshoc/lib/types";
import { publicationInputSchema } from "@/data/sshoc/validation-schemas/publication";

export interface Publication extends ItemBase {
	category: "publication";
	dateCreated?: IsoDateString;
	dateLastUpdated?: IsoDateString;
}

export interface PublicationInput extends ItemBaseInput {
	// category: 'publication'
	dateCreated?: IsoDateString;
	dateLastUpdated?: IsoDateString;
}

export namespace GetPublications {
	export type SearchParams = PaginatedRequest<{
		/** @default true */
		approved?: boolean;
	}>;
	export type Params = SearchParams;
	export type Response = PaginatedResponse<{
		publications: Array<Publication>;
	}>;
}

export async function getPublications(
	params: GetPublications.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetPublications.Response> {
	const response = await api.getPublications(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetPublication {
	export interface PathParams {
		persistentId: Publication["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
		/** @default true */
		approved?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Response = Publication;
}

export async function getPublication(
	params: GetPublication.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetPublication.Response> {
	const response = await api.getPublication(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetPublicationVersion {
	export interface PathParams {
		persistentId: Publication["persistentId"];
		versionId: Publication["id"];
	}
	export type Params = PathParams;
	export type Response = Publication;
}

export async function getPublicationVersion(
	params: GetPublicationVersion.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetPublicationVersion.Response> {
	const response = await api.getPublicationVersion(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetPublicationHistory {
	export interface PathParams {
		persistentId: Publication["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
		/** @default true */
		approved?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Response = Array<ItemHistoryEntry>;
}

export async function getPublicationHistory(
	params: GetPublicationHistory.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetPublicationHistory.Response> {
	const response = await api.getPublicationHistory(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetPublicationInformationContributors {
	export interface PathParams {
		persistentId: Publication["persistentId"];
	}
	export type Params = PathParams;
	export type Response = Array<User>;
}

export async function getPublicationInformationContributors(
	params: GetPublicationInformationContributors.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetPublicationInformationContributors.Response> {
	const response = await api.getPublicationInformationContributors(
		createConfig(auth),
		params,
		requestOptions,
	);

	return response.data;
}

export namespace GetPublicationVersionInformationContributors {
	export interface PathParams {
		persistentId: Publication["persistentId"];
		versionId: Publication["id"];
	}
	export type Params = PathParams;
	export type Response = Array<User>;
}

export async function getPublicationVersionInformationContributors(
	params: GetPublicationVersionInformationContributors.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetPublicationVersionInformationContributors.Response> {
	const response = await api.getPublicationVersionInformationContributors(
		createConfig(auth),
		params,
		requestOptions,
	);

	return response.data;
}

export namespace CreatePublication {
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
	}
	export type Params = SearchParams;
	export type Body = PublicationInput;
	export type Response = Publication;
}

export async function createPublication(
	params: CreatePublication.Params,
	data: CreatePublication.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreatePublication.Response> {
	const body = publicationInputSchema.parse(data);
	const response = await api.createPublication(
		createConfig(auth),
		{ ...params, body },
		requestOptions,
	);

	return response.data;
}

export namespace CommitDraftPublication {
	export interface PathParams {
		persistentId: Publication["persistentId"];
	}
	export type Params = PathParams;
	export type Response = Publication;
}

export async function commitDraftPublication(
	params: CommitDraftPublication.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CommitDraftPublication.Response> {
	const response = await api.commitPublicationDraft(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace UpdatePublication {
	export interface PathParams {
		persistentId: Publication["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
		/** @default true */
		approved?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Body = PublicationInput;
	export type Response = Publication;
}

export async function updatePublication(
	params: UpdatePublication.Params,
	data: UpdatePublication.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdatePublication.Response> {
	const body = publicationInputSchema.parse(data);
	const response = await api.updatePublication(
		createConfig(auth),
		{ ...params, body },
		requestOptions,
	);

	return response.data;
}

export namespace DeletePublication {
	export interface PathParams {
		persistentId: Publication["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Response = void;
}

export async function deletePublication(
	params: DeletePublication.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeletePublication.Response> {
	await api.deletePublication(createConfig(auth), params, requestOptions);
}

export namespace DeletePublicationVersion {
	export interface PathParams {
		persistentId: Publication["persistentId"];
		versionId: Publication["id"];
	}
	export type Params = PathParams;
	export type Response = void;
}

export async function deletePublicationVersion(
	params: DeletePublicationVersion.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeletePublicationVersion.Response> {
	await api.deletePublicationVersion(createConfig(auth), params, requestOptions);
}

export namespace RevertPublicationToVersion {
	export interface PathParams {
		persistentId: Publication["persistentId"];
		versionId: Publication["id"];
	}
	export type Params = PathParams;
	export type Response = Publication;
}

export async function revertPublicationToVersion(
	params: RevertPublicationToVersion.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<RevertPublicationToVersion.Response> {
	const response = await api.revertPublicationVersion(createConfig(auth), params, requestOptions);

	return response.data;
}

export const approvePublicationVersion = revertPublicationToVersion;

export namespace GetMergedPublication {
	export interface PathParams {
		persistentId: Publication["persistentId"];
	}
	export interface SearchParams {
		with: Array<Publication["persistentId"]>;
	}
	export type Params = PathParams & SearchParams;
	export type Response = Publication;
}

export async function getMergedPublication(
	params: GetMergedPublication.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetMergedPublication.Response> {
	const response = await api.getPublicationMerge(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace MergePublications {
	export interface SearchParams {
		with: Array<Publication["persistentId"]>;
	}
	export type Params = SearchParams;
	export type Body = PublicationInput;
	export type Response = Publication;
}

export async function mergePublications(
	params: MergePublications.Params,
	data: MergePublications.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<MergePublications.Response> {
	const body = publicationInputSchema.parse(data);
	const response = await api.mergePublications(
		createConfig(auth),
		{ ...params, body },
		requestOptions,
	);

	return response.data;
}

export namespace GetPublicationDiff {
	export interface PathParams {
		persistentId: Publication["persistentId"];
	}
	export interface SearchParams {
		/** `persistentId` of item to compare with. */
		with: Publication["persistentId"];
		/** `versionId` of item to compare with. */
		otherVersionId?: Publication["id"];
	}
	export type Params = PathParams & SearchParams;
	export type Response = ItemsDiff;
}

export async function getPublicationDiff(
	params: GetPublicationDiff.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetPublicationDiff.Response> {
	const response = await api.getPublicationDiff(createConfig(auth), params, requestOptions);

	/** Unchanged fields are omitted, and never `null`. */
	return response.data as GetPublicationDiff.Response;
}

export namespace GetPublicationVersionDiff {
	export interface PathParams {
		persistentId: Publication["persistentId"];
		versionId: Publication["id"];
	}
	export interface SearchParams {
		/** `persistentId` of item to compare with. */
		with: Publication["persistentId"];
		/** `versionId` of item to compare with. */
		otherVersionId?: Publication["id"];
	}
	export type Params = PathParams & SearchParams;
	export type Response = ItemsDiff;
}

export async function getPublicationVersionDiff(
	params: GetPublicationVersionDiff.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetPublicationVersionDiff.Response> {
	const response = await api.getPublicationVersionDiff(createConfig(auth), params, requestOptions);

	/** Unchanged fields are omitted, and never `null`. */
	return response.data as GetPublicationVersionDiff.Response;
}

export namespace GetPublicationSources {
	export interface PathParams {
		persistentId: Publication["persistentId"];
	}
	export type Params = PathParams;
	export type Response = Array<Source>;
}

export async function getPublicationSources(
	params: GetPublicationSources.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetPublicationSources.Response> {
	const response = await api.getPublicationSources(createConfig(auth), params, requestOptions);

	return response.data;
}
