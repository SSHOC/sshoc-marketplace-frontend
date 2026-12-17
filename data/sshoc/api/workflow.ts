import * as api from "@acdh-oeaw/api-client-sshoc";

import type { AuthData, PaginatedRequest, PaginatedResponse } from "@/data/sshoc/api/common";
import type { ItemBase, ItemBaseInput, ItemHistoryEntry, ItemsDiff } from "@/data/sshoc/api/item";
import type { Source } from "@/data/sshoc/api/source";
import type { User } from "@/data/sshoc/api/user";
import type { WorkflowStep } from "@/data/sshoc/api/workflow-step";
import { createConfig } from "@/data/sshoc/lib/client";
import type { AllowedRequestOptions } from "@/data/sshoc/lib/types";
import { workflowInputSchema } from "@/data/sshoc/validation-schemas/workflow";

export interface Workflow extends ItemBase {
	category: "workflow";
	composedOf: Array<WorkflowStep>;
	flags: Array<api.WorkflowFlag>;
}

export type WorkflowInput = ItemBaseInput;

export namespace GetWorkflows {
	export type SearchParams = PaginatedRequest<{
		/** @default true */
		approved?: boolean;
	}>;
	export type Params = SearchParams;
	export type Response = PaginatedResponse<{
		workflows: Array<Workflow>;
	}>;
}

export async function getWorkflows(
	params: GetWorkflows.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetWorkflows.Response> {
	const response = await api.getWorkflows(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetWorkflow {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
		/** @default true */
		approved?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Response = Workflow;
}

export async function getWorkflow(
	params: GetWorkflow.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetWorkflow.Response> {
	const response = await api.getWorkflow(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetWorkflowVersion {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
		versionId: Workflow["id"];
	}
	export type Params = PathParams;
	export type Response = Workflow;
}

export async function getWorkflowVersion(
	params: GetWorkflowVersion.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetWorkflowVersion.Response> {
	const response = await api.getWorkflowVersion(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetWorkflowHistory {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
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

export async function getWorkflowHistory(
	params: GetWorkflowHistory.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetWorkflowHistory.Response> {
	const response = await api.getWorkflowHistory(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetWorkflowInformationContributors {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
	}
	export type Params = PathParams;
	export type Response = Array<User>;
}

export async function getWorkflowInformationContributors(
	params: GetWorkflowInformationContributors.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetWorkflowInformationContributors.Response> {
	const response = await api.getWorkflowInformationContributors(
		createConfig(auth),
		params,
		requestOptions,
	);

	return response.data;
}

export namespace GetWorkflowVersionInformationContributors {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
		versionId: Workflow["id"];
	}
	export type Params = PathParams;
	export type Response = Array<User>;
}

export async function getWorkflowVersionInformationContributors(
	params: GetWorkflowVersionInformationContributors.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetWorkflowVersionInformationContributors.Response> {
	const response = await api.getWorkflowVersionInformationContributors(
		createConfig(auth),
		params,
		requestOptions,
	);

	return response.data;
}

export namespace CreateWorkflow {
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
		/** @default false */
		createHandle?: boolean;
	}
	export type Params = SearchParams;
	export type Body = WorkflowInput;
	export type Response = Workflow;
}

export async function createWorkflow(
	params: CreateWorkflow.Params,
	data: CreateWorkflow.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreateWorkflow.Response> {
	const body = workflowInputSchema.parse(data);
	const response = await api.createWorkflow(
		createConfig(auth),
		{ ...params, body },
		requestOptions,
	);

	return response.data;
}

export namespace CommitDraftWorkflow {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
	}
	export type Params = PathParams;
	export type Response = Workflow;
}

export async function commitDraftWorkflow(
	params: CommitDraftWorkflow.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CommitDraftWorkflow.Response> {
	const response = await api.commitWorkflowDraft(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace UpdateWorkflow {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
		/** @default true */
		approved?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Body = WorkflowInput;
	export type Response = Workflow;
}

export async function updateWorkflow(
	params: UpdateWorkflow.Params,
	data: UpdateWorkflow.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdateWorkflow.Response> {
	const body = workflowInputSchema.parse(data);
	const response = await api.updateWorkflow(
		createConfig(auth),
		{ ...params, body },
		requestOptions,
	);

	return response.data;
}

export namespace DeleteWorkflow {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Response = void;
}

export async function deleteWorkflow(
	params: DeleteWorkflow.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteWorkflow.Response> {
	await api.deleteWorkflow(createConfig(auth), params, requestOptions);
}

export namespace DeleteWorkflowVersion {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
		versionId: Workflow["id"];
	}
	export type Params = PathParams;
	export type Response = void;
}

export async function deleteWorkflowVersion(
	params: DeleteWorkflowVersion.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteWorkflowVersion.Response> {
	await api.deleteWorkflowVersion(createConfig(auth), params, requestOptions);
}

export namespace RevertWorkflowToVersion {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
		versionId: Workflow["id"];
	}
	export type Params = PathParams;
	export type Response = Workflow;
}

export async function revertWorkflowToVersion(
	params: RevertWorkflowToVersion.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<RevertWorkflowToVersion.Response> {
	const response = await api.revertWorkflowVersion(createConfig(auth), params, requestOptions);

	return response.data;
}

export const approveWorkflowVersion = revertWorkflowToVersion;

export namespace GetMergedWorkflow {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
	}
	export interface SearchParams {
		with: Array<Workflow["persistentId"]>;
	}
	export type Params = PathParams & SearchParams;
	export type Response = Workflow;
}

export async function getMergedWorkflow(
	params: GetMergedWorkflow.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetMergedWorkflow.Response> {
	const response = await api.getWorkflowMerge(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace MergeWorkflows {
	export interface SearchParams {
		with: Array<Workflow["persistentId"]>;
	}
	export type Params = SearchParams;
	export type Body = WorkflowInput;
	export type Response = Workflow;
}

export async function mergeWorkflows(
	params: MergeWorkflows.Params,
	data: MergeWorkflows.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<MergeWorkflows.Response> {
	const body = workflowInputSchema.parse(data);
	const response = await api.mergeWorkflows(
		createConfig(auth),
		{ ...params, body },
		requestOptions,
	);

	return response.data;
}

export namespace GetWorkflowDiff {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
	}
	export interface SearchParams {
		/** `persistentId` of item to compare with. */
		with: Workflow["persistentId"];
		/** `versionId` of item to compare with. */
		otherVersionId?: Workflow["id"];
	}
	export type Params = PathParams & SearchParams;
	export type Response = ItemsDiff;
}

export async function getWorkflowDiff(
	params: GetWorkflowDiff.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetWorkflowDiff.Response> {
	const response = await api.getWorkflowDiff(createConfig(auth), params, requestOptions);

	/** Unchanged fields are omitted, and never `null`. */
	return response.data as GetWorkflowDiff.Response;
}

export namespace GetWorkflowVersionDiff {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
		versionId: Workflow["id"];
	}
	export interface SearchParams {
		/** `persistentId` of item to compare with. */
		with: Workflow["persistentId"];
		/** `versionId` of item to compare with. */
		otherVersionId?: Workflow["id"];
	}
	export type Params = PathParams & SearchParams;
	export type Response = ItemsDiff;
}

export async function getWorkflowVersionDiff(
	params: GetWorkflowVersionDiff.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetWorkflowVersionDiff.Response> {
	const response = await api.getWorkflowVersionDiff(createConfig(auth), params, requestOptions);

	/** Unchanged fields are omitted, and never `null`. */
	return response.data as GetWorkflowVersionDiff.Response;
}

export namespace GetWorkflowSources {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
	}
	export type Params = PathParams;
	export type Response = Array<Source>;
}

export async function getWorkflowSources(
	params: GetWorkflowSources.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetWorkflowSources.Response> {
	const response = await api.getWorkflowSources(createConfig(auth), params, requestOptions);

	return response.data;
}
