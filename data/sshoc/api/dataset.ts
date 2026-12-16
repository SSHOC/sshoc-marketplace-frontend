import * as api from "@acdh-oeaw/api-client-sshoc";

import type { AuthData, PaginatedRequest, PaginatedResponse } from "@/data/sshoc/api/common";
import type { ItemBase, ItemBaseInput, ItemHistoryEntry, ItemsDiff } from "@/data/sshoc/api/item";
import type { Source } from "@/data/sshoc/api/source";
import type { User } from "@/data/sshoc/api/user";
import { createConfig } from "@/data/sshoc/lib/client";
import type { AllowedRequestOptions, IsoDateString } from "@/data/sshoc/lib/types";
import { datasetInputSchema } from "@/data/sshoc/validation-schemas/dataset";

export interface Dataset extends ItemBase {
	category: "dataset";
	dateCreated?: IsoDateString;
	dateLastUpdated?: IsoDateString;
}

export interface DatasetInput extends ItemBaseInput {
	// category: 'dataset'
	dateCreated?: IsoDateString;
	dateLastUpdated?: IsoDateString;
}

export namespace GetDatasets {
	export type SearchParams = PaginatedRequest<{
		/** @default true */
		approved?: boolean;
	}>;
	export type Params = SearchParams;
	export type Response = PaginatedResponse<{
		datasets: Array<Dataset>;
	}>;
}

export async function getDatasets(
	params: GetDatasets.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetDatasets.Response> {
	const response = await api.getDatasets(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetDataset {
	export interface PathParams {
		persistentId: Dataset["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
		/** @default true */
		approved?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Response = Dataset;
}

export async function getDataset(
	params: GetDataset.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetDataset.Response> {
	const response = await api.getDataset(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetDatasetVersion {
	export interface PathParams {
		persistentId: Dataset["persistentId"];
		versionId: Dataset["id"];
	}
	export type Params = PathParams;
	export type Response = Dataset;
}

export async function getDatasetVersion(
	params: GetDatasetVersion.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetDatasetVersion.Response> {
	const response = await api.getDatasetVersion(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetDatasetHistory {
	export interface PathParams {
		persistentId: Dataset["persistentId"];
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

export async function getDatasetHistory(
	params: GetDatasetHistory.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetDatasetHistory.Response> {
	const response = await api.getDatasetHistory(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetDatasetInformationContributors {
	export interface PathParams {
		persistentId: Dataset["persistentId"];
	}
	export type Params = PathParams;
	export type Response = Array<User>;
}

export async function getDatasetInformationContributors(
	params: GetDatasetInformationContributors.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetDatasetInformationContributors.Response> {
	const response = await api.getDatasetInformationContributors(
		createConfig(auth),
		params,
		requestOptions,
	);

	return response.data;
}

export namespace GetDatasetVersionInformationContributors {
	export interface PathParams {
		persistentId: Dataset["persistentId"];
		versionId: Dataset["id"];
	}
	export type Params = PathParams;
	export type Response = Array<User>;
}

export async function getDatasetVersionInformationContributors(
	params: GetDatasetVersionInformationContributors.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetDatasetVersionInformationContributors.Response> {
	const response = await api.getDatasetVersionInformationContributors(
		createConfig(auth),
		params,
		requestOptions,
	);

	return response.data;
}

export namespace CreateDataset {
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
	}
	export type Params = SearchParams;
	export type Body = DatasetInput;
	export type Response = Dataset;
}

export async function createDataset(
	params: CreateDataset.Params,
	data: CreateDataset.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreateDataset.Response> {
	const body = datasetInputSchema.parse(data);
	const response = await api.createDataset(createConfig(auth), { ...params, body }, requestOptions);

	return response.data;
}

export namespace CommitDraftDataset {
	export interface PathParams {
		persistentId: Dataset["persistentId"];
	}
	export type Params = PathParams;
	export type Response = Dataset;
}

export async function commitDraftDataset(
	params: CommitDraftDataset.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CommitDraftDataset.Response> {
	const response = await api.commitDatasetDraft(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace UpdateDataset {
	export interface PathParams {
		persistentId: Dataset["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
		/** @default true */
		approved?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Body = DatasetInput;
	export type Response = Dataset;
}

export async function updateDataset(
	params: UpdateDataset.Params,
	data: UpdateDataset.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdateDataset.Response> {
	const body = datasetInputSchema.parse(data);
	const response = await api.updateDataset(createConfig(auth), { ...params, body }, requestOptions);

	return response.data;
}

export namespace DeleteDataset {
	export interface PathParams {
		persistentId: Dataset["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Response = void;
}

export async function deleteDataset(
	params: DeleteDataset.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteDataset.Response> {
	await api.deleteDataset(createConfig(auth), params, requestOptions);
}

export namespace DeleteDatasetVersion {
	export interface PathParams {
		persistentId: Dataset["persistentId"];
		versionId: Dataset["id"];
	}
	export type Params = PathParams;
	export type Response = void;
}

export async function deleteDatasetVersion(
	params: DeleteDatasetVersion.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteDatasetVersion.Response> {
	await api.deleteDatasetVersion(createConfig(auth), params, requestOptions);
}

export namespace RevertDatasetToVersion {
	export interface PathParams {
		persistentId: Dataset["persistentId"];
		versionId: Dataset["id"];
	}
	export type Params = PathParams;
	export type Response = Dataset;
}

export async function revertDatasetToVersion(
	params: RevertDatasetToVersion.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<RevertDatasetToVersion.Response> {
	const response = await api.revertDatasetVersion(createConfig(auth), params, requestOptions);

	return response.data;
}

export const approveDatasetVersion = revertDatasetToVersion;
export const rejectDatasetVersion = deleteDatasetVersion;

export namespace GetMergedDataset {
	export interface PathParams {
		persistentId: Dataset["persistentId"];
	}
	export interface SearchParams {
		with: Array<Dataset["persistentId"]>;
	}
	export type Params = PathParams & SearchParams;
	export type Response = Dataset;
}

export async function getMergedDataset(
	params: GetMergedDataset.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetMergedDataset.Response> {
	const response = await api.getDatasetMerge(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace MergeDatasets {
	export interface SearchParams {
		with: Array<Dataset["persistentId"]>;
	}
	export type Params = SearchParams;
	export type Body = DatasetInput;
	export type Response = Dataset;
}

export async function mergeDatasets(
	params: MergeDatasets.Params,
	data: MergeDatasets.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<MergeDatasets.Response> {
	const body = datasetInputSchema.parse(data);
	const response = await api.mergeDatasets(createConfig(auth), { ...params, body }, requestOptions);

	return response.data;
}

export namespace GetDatasetDiff {
	export interface PathParams {
		persistentId: Dataset["persistentId"];
	}
	export interface SearchParams {
		/** `persistentId` of item to compare with. */
		with: Dataset["persistentId"];
		/** `versionId` of item to compare with. */
		otherVersionId?: Dataset["id"];
	}
	export type Params = PathParams & SearchParams;
	export type Response = ItemsDiff;
}

export async function getDatasetDiff(
	params: GetDatasetDiff.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetDatasetDiff.Response> {
	const response = await api.getDatasetDiff(createConfig(auth), params, requestOptions);

	/** Unchanged fields are omitted, and never `null`. */
	return response.data as GetDatasetDiff.Response;
}

export namespace GetDatasetVersionDiff {
	export interface PathParams {
		persistentId: Dataset["persistentId"];
		versionId: Dataset["id"];
	}
	export interface SearchParams {
		/** `persistentId` of item to compare with. */
		with: Dataset["persistentId"];
		/** `versionId` of item to compare with. */
		otherVersionId?: Dataset["id"];
	}
	export type Params = PathParams & SearchParams;
	export type Response = ItemsDiff;
}

export async function getDatasetVersionDiff(
	params: GetDatasetVersionDiff.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetDatasetVersionDiff.Response> {
	const response = await api.getDatasetVersionDiff(createConfig(auth), params, requestOptions);

	/** Unchanged fields are omitted, and never `null`. */
	return response.data as GetDatasetVersionDiff.Response;
}

export namespace GetDatasetSources {
	export interface PathParams {
		persistentId: Dataset["persistentId"];
	}
	export type Params = PathParams;
	export type Response = Array<Source>;
}

export async function getDatasetSources(
	params: GetDatasetSources.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetDatasetSources.Response> {
	const response = await api.getDatasetSources(createConfig(auth), params, requestOptions);

	return response.data;
}
