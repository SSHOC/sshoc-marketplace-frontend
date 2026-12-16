import * as api from "@acdh-oeaw/api-client-sshoc";

import type { AuthData, PaginatedRequest, PaginatedResponse } from "@/data/sshoc/api/common";
import type { ItemBase, ItemBaseInput, ItemHistoryEntry, ItemsDiff } from "@/data/sshoc/api/item";
import type { Source } from "@/data/sshoc/api/source";
import type { User } from "@/data/sshoc/api/user";
import { createConfig } from "@/data/sshoc/lib/client";
import type { AllowedRequestOptions, IsoDateString } from "@/data/sshoc/lib/types";
import { trainingMaterialInputSchema } from "@/data/sshoc/validation-schemas/training-material";

export interface TrainingMaterial extends ItemBase {
	category: "training-material";
	dateCreated?: IsoDateString;
	dateLastUpdated?: IsoDateString;
}

export interface TrainingMaterialInput extends ItemBaseInput {
	// category: 'training-material'
	dateCreated?: IsoDateString;
	dateLastUpdated?: IsoDateString;
}

export namespace GetTrainingMaterials {
	export type SearchParams = PaginatedRequest<{
		/** @default true */
		approved?: boolean;
	}>;
	export type Params = SearchParams;
	export type Response = PaginatedResponse<{
		trainingMaterials: Array<TrainingMaterial>;
	}>;
}

export async function getTrainingMaterials(
	params: GetTrainingMaterials.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetTrainingMaterials.Response> {
	const response = await api.getTrainingMaterials(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetTrainingMaterial {
	export interface PathParams {
		persistentId: TrainingMaterial["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
		/** @default true */
		approved?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Response = TrainingMaterial;
}

export async function getTrainingMaterial(
	params: GetTrainingMaterial.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetTrainingMaterial.Response> {
	const response = await api.getTrainingMaterial(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetTrainingMaterialVersion {
	export interface PathParams {
		persistentId: TrainingMaterial["persistentId"];
		versionId: TrainingMaterial["id"];
	}
	export type Params = PathParams;
	export type Response = TrainingMaterial;
}

export async function getTrainingMaterialVersion(
	params: GetTrainingMaterialVersion.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetTrainingMaterialVersion.Response> {
	const response = await api.getTrainingMaterialVersion(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetTrainingMaterialHistory {
	export interface PathParams {
		persistentId: TrainingMaterial["persistentId"];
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

export async function getTrainingMaterialHistory(
	params: GetTrainingMaterialHistory.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetTrainingMaterialHistory.Response> {
	const response = await api.getTrainingMaterialHistory(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetTrainingMaterialInformationContributors {
	export interface PathParams {
		persistentId: TrainingMaterial["persistentId"];
	}
	export type Params = PathParams;
	export type Response = Array<User>;
}

export async function getTrainingMaterialInformationContributors(
	params: GetTrainingMaterialInformationContributors.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetTrainingMaterialInformationContributors.Response> {
	const response = await api.getTrainingMaterialInformationContributors(
		createConfig(auth),
		params,
		requestOptions,
	);

	return response.data;
}

export namespace GetTrainingMaterialVersionInformationContributors {
	export interface PathParams {
		persistentId: TrainingMaterial["persistentId"];
		versionId: TrainingMaterial["id"];
	}
	export type Params = PathParams;
	export type Response = Array<User>;
}

export async function getTrainingMaterialVersionInformationContributors(
	params: GetTrainingMaterialVersionInformationContributors.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetTrainingMaterialVersionInformationContributors.Response> {
	const response = await api.getTrainingMaterialVersionInformationContributors(
		createConfig(auth),
		params,
		requestOptions,
	);

	return response.data;
}

export namespace CreateTrainingMaterial {
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
	}
	export type Params = SearchParams;
	export type Body = TrainingMaterialInput;
	export type Response = TrainingMaterial;
}

export async function createTrainingMaterial(
	params: CreateTrainingMaterial.Params,
	data: CreateTrainingMaterial.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreateTrainingMaterial.Response> {
	const body = trainingMaterialInputSchema.parse(data);
	const response = await api.createTrainingMaterial(
		createConfig(auth),
		{ ...params, body },
		requestOptions,
	);

	return response.data;
}

export namespace CommitDraftTrainingMaterial {
	export interface PathParams {
		persistentId: TrainingMaterial["persistentId"];
	}
	export type Params = PathParams;
	export type Response = TrainingMaterial;
}

export async function commitDraftTrainingMaterial(
	params: CommitDraftTrainingMaterial.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CommitDraftTrainingMaterial.Response> {
	const response = await api.commitTrainingMaterialDraft(
		createConfig(auth),
		params,
		requestOptions,
	);

	return response.data;
}

export namespace UpdateTrainingMaterial {
	export interface PathParams {
		persistentId: TrainingMaterial["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
		/** @default true */
		approved?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Body = TrainingMaterialInput;
	export type Response = TrainingMaterial;
}

export async function updateTrainingMaterial(
	params: UpdateTrainingMaterial.Params,
	data: UpdateTrainingMaterial.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdateTrainingMaterial.Response> {
	const body = trainingMaterialInputSchema.parse(data);
	const response = await api.updateTrainingMaterial(
		createConfig(auth),
		{ ...params, body },
		requestOptions,
	);

	return response.data;
}

export namespace DeleteTrainingMaterial {
	export interface PathParams {
		persistentId: TrainingMaterial["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Response = void;
}

export async function deleteTrainingMaterial(
	params: DeleteTrainingMaterial.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteTrainingMaterial.Response> {
	await api.deleteTrainingMaterial(createConfig(auth), params, requestOptions);
}

export namespace DeleteTrainingMaterialVersion {
	export interface PathParams {
		persistentId: TrainingMaterial["persistentId"];
		versionId: TrainingMaterial["id"];
	}
	export type Params = PathParams;
	export type Response = void;
}

export async function deleteTrainingMaterialVersion(
	params: DeleteTrainingMaterialVersion.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteTrainingMaterialVersion.Response> {
	await api.deleteTrainingMaterialVersion(createConfig(auth), params, requestOptions);
}

export namespace RevertTrainingMaterialToVersion {
	export interface PathParams {
		persistentId: TrainingMaterial["persistentId"];
		versionId: TrainingMaterial["id"];
	}
	export type Params = PathParams;
	export type Response = TrainingMaterial;
}

export async function revertTrainingMaterialToVersion(
	params: RevertTrainingMaterialToVersion.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<RevertTrainingMaterialToVersion.Response> {
	const response = await api.revertTrainingMaterialVersion(
		createConfig(auth),
		params,
		requestOptions,
	);

	return response.data;
}

export const approveTrainingMaterialVersion = revertTrainingMaterialToVersion;

export namespace GetMergedTrainingMaterial {
	export interface PathParams {
		persistentId: TrainingMaterial["persistentId"];
	}
	export interface SearchParams {
		with: Array<TrainingMaterial["persistentId"]>;
	}
	export type Params = PathParams & SearchParams;
	export type Response = TrainingMaterial;
}

export async function getMergedTrainingMaterial(
	params: GetMergedTrainingMaterial.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetMergedTrainingMaterial.Response> {
	const response = await api.getTrainingMaterialMerge(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace MergeTrainingMaterials {
	export interface SearchParams {
		with: Array<TrainingMaterial["persistentId"]>;
	}
	export type Params = SearchParams;
	export type Body = TrainingMaterialInput;
	export type Response = TrainingMaterial;
}

export async function mergeTrainingMaterials(
	params: MergeTrainingMaterials.Params,
	data: MergeTrainingMaterials.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<MergeTrainingMaterials.Response> {
	const body = trainingMaterialInputSchema.parse(data);
	const response = await api.mergeTrainingMaterials(
		createConfig(auth),
		{ ...params, body },
		requestOptions,
	);

	return response.data;
}

export namespace GetTrainingMaterialDiff {
	export interface PathParams {
		persistentId: TrainingMaterial["persistentId"];
	}
	export interface SearchParams {
		/** `persistentId` of item to compare with. */
		with: TrainingMaterial["persistentId"];
		/** `versionId` of item to compare with. */
		otherVersionId?: TrainingMaterial["id"];
	}
	export type Params = PathParams & SearchParams;
	export type Response = ItemsDiff;
}

export async function getTrainingMaterialDiff(
	params: GetTrainingMaterialDiff.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetTrainingMaterialDiff.Response> {
	const response = await api.getTrainingMaterialDiff(createConfig(auth), params, requestOptions);

	/** Unchanged fields are omitted, and never `null`. */
	return response.data as GetTrainingMaterialDiff.Response;
}

export namespace GetTrainingMaterialVersionDiff {
	export interface PathParams {
		persistentId: TrainingMaterial["persistentId"];
		versionId: TrainingMaterial["id"];
	}
	export interface SearchParams {
		/** `persistentId` of item to compare with. */
		with: TrainingMaterial["persistentId"];
		/** `versionId` of item to compare with. */
		otherVersionId?: TrainingMaterial["id"];
	}
	export type Params = PathParams & SearchParams;
	export type Response = ItemsDiff;
}

export async function getTrainingMaterialVersionDiff(
	params: GetTrainingMaterialVersionDiff.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetTrainingMaterialVersionDiff.Response> {
	const response = await api.getTrainingMaterialVersionDiff(
		createConfig(auth),
		params,
		requestOptions,
	);

	/** Unchanged fields are omitted, and never `null`. */
	return response.data as GetTrainingMaterialVersionDiff.Response;
}

export namespace GetTrainingMaterialSources {
	export interface PathParams {
		persistentId: TrainingMaterial["persistentId"];
	}
	export type Params = PathParams;
	export type Response = Array<Source>;
}

export async function getTrainingMaterialSources(
	params: GetTrainingMaterialSources.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetTrainingMaterialSources.Response> {
	const response = await api.getTrainingMaterialSources(createConfig(auth), params, requestOptions);

	return response.data;
}
