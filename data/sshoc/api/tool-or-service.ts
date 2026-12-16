import * as api from "@acdh-oeaw/api-client-sshoc";

import type { AuthData, PaginatedRequest, PaginatedResponse } from "@/data/sshoc/api/common";
import type { ItemBase, ItemBaseInput, ItemHistoryEntry, ItemsDiff } from "@/data/sshoc/api/item";
import type { Source } from "@/data/sshoc/api/source";
import type { User } from "@/data/sshoc/api/user";
import { createConfig } from "@/data/sshoc/lib/client";
import type { AllowedRequestOptions } from "@/data/sshoc/lib/types";
import { toolInputSchema } from "@/data/sshoc/validation-schemas/tool";

export interface Tool extends ItemBase {
	category: "tool-or-service";
}

export type ToolInput = ItemBaseInput;

export namespace GetTools {
	export type SearchParams = PaginatedRequest<{
		/** @default true */
		approved?: boolean;
	}>;
	export type Params = SearchParams;
	export type Response = PaginatedResponse<{
		tools: Array<Tool>;
	}>;
}

export async function getTools(
	params: GetTools.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetTools.Response> {
	const response = await api.getTools(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetTool {
	export interface PathParams {
		persistentId: Tool["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
		/** @default true */
		approved?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Response = Tool;
}

export async function getTool(
	params: GetTool.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetTool.Response> {
	const response = await api.getTool(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetToolVersion {
	export interface PathParams {
		persistentId: Tool["persistentId"];
		versionId: Tool["id"];
	}
	export type Params = PathParams;
	export type Response = Tool;
}

export async function getToolVersion(
	params: GetToolVersion.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetToolVersion.Response> {
	const response = await api.getToolVersion(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetToolHistory {
	export interface PathParams {
		persistentId: Tool["persistentId"];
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

export async function getToolHistory(
	params: GetToolHistory.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetToolHistory.Response> {
	const response = await api.getToolHistory(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetToolInformationContributors {
	export interface PathParams {
		persistentId: Tool["persistentId"];
	}
	export type Params = PathParams;
	export type Response = Array<User>;
}

export async function getToolInformationContributors(
	params: GetToolInformationContributors.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetToolInformationContributors.Response> {
	const response = await api.getToolInformationContributors(
		createConfig(auth),
		params,
		requestOptions,
	);

	return response.data;
}

export namespace GetToolVersionInformationContributors {
	export interface PathParams {
		persistentId: Tool["persistentId"];
		versionId: Tool["id"];
	}
	export type Params = PathParams;
	export type Response = Array<User>;
}

export async function getToolVersionInformationContributors(
	params: GetToolVersionInformationContributors.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetToolVersionInformationContributors.Response> {
	const response = await api.getToolVersionInformationContributors(
		createConfig(auth),
		params,
		requestOptions,
	);

	return response.data;
}

export namespace CreateTool {
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
	}
	export type Params = SearchParams;
	export type Body = ToolInput;
	export type Response = Tool;
}

export async function createTool(
	params: CreateTool.Params,
	data: CreateTool.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreateTool.Response> {
	const body = toolInputSchema.parse(data);
	const response = await api.createTool(createConfig(auth), { ...params, body }, requestOptions);

	return response.data;
}

export namespace CommitDraftTool {
	export interface PathParams {
		persistentId: Tool["persistentId"];
	}
	export type Params = PathParams;
	export type Response = Tool;
}

export async function commitDraftTool(
	params: CommitDraftTool.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CommitDraftTool.Response> {
	const response = await api.commitToolDraft(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace UpdateTool {
	export interface PathParams {
		persistentId: Tool["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
		/** @default true */
		approved?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Body = ToolInput;
	export type Response = Tool;
}

export async function updateTool(
	params: UpdateTool.Params,
	data: UpdateTool.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdateTool.Response> {
	const body = toolInputSchema.parse(data);
	const response = await api.updateTool(createConfig(auth), { ...params, body }, requestOptions);

	return response.data;
}

export namespace DeleteTool {
	export interface PathParams {
		persistentId: Tool["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Response = void;
}

export async function deleteTool(
	params: DeleteTool.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteTool.Response> {
	await api.deleteTool(createConfig(auth), params, requestOptions);
}

export namespace DeleteToolVersion {
	export interface PathParams {
		persistentId: Tool["persistentId"];
		versionId: Tool["id"];
	}
	export type Params = PathParams;
	export type Response = void;
}

export async function deleteToolVersion(
	params: DeleteToolVersion.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteToolVersion.Response> {
	await api.deleteToolVersion(createConfig(auth), params, requestOptions);
}

export namespace RevertToolToVersion {
	export interface PathParams {
		persistentId: Tool["persistentId"];
		versionId: Tool["id"];
	}
	export type Params = PathParams;
	export type Response = Tool;
}

export async function revertToolToVersion(
	params: RevertToolToVersion.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<RevertToolToVersion.Response> {
	const response = await api.revertToolVersion(createConfig(auth), params, requestOptions);

	return response.data;
}

export const approveToolVersion = revertToolToVersion;

export namespace GetMergedTool {
	export interface PathParams {
		persistentId: Tool["persistentId"];
	}
	export interface SearchParams {
		with: Array<Tool["persistentId"]>;
	}
	export type Params = PathParams & SearchParams;
	export type Response = Tool;
}

export async function getMergedTool(
	params: GetMergedTool.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetMergedTool.Response> {
	const response = await api.getToolMerge(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace MergeTools {
	export interface SearchParams {
		with: Array<Tool["persistentId"]>;
	}
	export type Params = SearchParams;
	export type Body = ToolInput;
	export type Response = Tool;
}

export async function mergeTools(
	params: MergeTools.Params,
	data: MergeTools.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<MergeTools.Response> {
	const body = toolInputSchema.parse(data);
	const response = await api.mergeTools(createConfig(auth), { ...params, body }, requestOptions);

	return response.data;
}

export namespace GetToolDiff {
	export interface PathParams {
		persistentId: Tool["persistentId"];
	}
	export interface SearchParams {
		/** `persistentId` of item to compare with. */
		with: Tool["persistentId"];
		/** `versionId` of item to compare with. */
		otherVersionId?: Tool["id"];
	}
	export type Params = PathParams & SearchParams;
	export type Response = ItemsDiff;
}

export async function getToolDiff(
	params: GetToolDiff.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetToolDiff.Response> {
	const response = await api.getToolDiff(createConfig(auth), params, requestOptions);

	/** Unchanged fields are omitted, and never `null`. */
	return response.data as GetToolDiff.Response;
}

export namespace GetToolVersionDiff {
	export interface PathParams {
		persistentId: Tool["persistentId"];
		versionId: Tool["id"];
	}
	export interface SearchParams {
		/** `persistentId` of item to compare with. */
		with: Tool["persistentId"];
		/** `versionId` of item to compare with. */
		otherVersionId?: Tool["id"];
	}
	export type Params = PathParams & SearchParams;
	export type Response = ItemsDiff;
}

export async function getToolVersionDiff(
	params: GetToolVersionDiff.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetToolVersionDiff.Response> {
	const response = await api.getToolVersionDiff(createConfig(auth), params, requestOptions);

	/** Unchanged fields are omitted, and never `null`. */
	return response.data as GetToolVersionDiff.Response;
}

export namespace GetToolSources {
	export interface PathParams {
		persistentId: Tool["persistentId"];
	}
	export type Params = PathParams;
	export type Response = Array<Source>;
}

export async function getToolSources(
	params: GetToolSources.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetToolSources.Response> {
	const response = await api.getToolSources(createConfig(auth), params, requestOptions);

	return response.data;
}
