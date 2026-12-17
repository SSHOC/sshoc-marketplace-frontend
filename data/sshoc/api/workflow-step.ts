import * as api from "@acdh-oeaw/api-client-sshoc";

import type { AuthData } from "@/data/sshoc/api/common";
import type { ItemBase, ItemBaseInput, ItemHistoryEntry, ItemsDiff } from "@/data/sshoc/api/item";
import type { Source } from "@/data/sshoc/api/source";
import type { User } from "@/data/sshoc/api/user";
import type { Workflow } from "@/data/sshoc/api/workflow";
import { createConfig } from "@/data/sshoc/lib/client";
import type { AllowedRequestOptions } from "@/data/sshoc/lib/types";
import { workflowStepInputSchema } from "@/data/sshoc/validation-schemas/workflow-step";

export interface WorkflowStep extends ItemBase {
	category: "step";
	composedOf: Array<WorkflowStep>;
}

export interface WorkflowStepInput extends ItemBaseInput {
	// category: 'step'
	stepNo?: number;
}

interface StepPathParams {
	persistentId: Workflow["persistentId"];
	stepPersistentId: WorkflowStep["persistentId"];
}

/** We use `persistentId` for the workflow, the api client uses it for the step. */
function toStepParams<T extends StepPathParams>(params: T) {
	const { persistentId: workflowPersistentId, stepPersistentId: persistentId, ...rest } = params;

	return { ...rest, workflowPersistentId, persistentId };
}

function toStepVersionParams<T extends StepPathParams & { stepVersionId: WorkflowStep["id"] }>(
	params: T,
) {
	const { stepVersionId: versionId, ...rest } = toStepParams(params);

	return { ...rest, versionId };
}

export namespace GetWorkflowStep {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
		stepPersistentId: WorkflowStep["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
		/** @default true */
		approved?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Response = WorkflowStep;
}

export async function getWorkflowStep(
	params: GetWorkflowStep.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetWorkflowStep.Response> {
	const response = await api.getStep(createConfig(auth), toStepParams(params), requestOptions);

	return response.data;
}

export namespace GetWorkflowStepVersion {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
		stepPersistentId: WorkflowStep["persistentId"];
		stepVersionId: WorkflowStep["id"];
	}
	export type Params = PathParams;
	export type Response = WorkflowStep;
}

export async function getWorkflowStepVersion(
	params: GetWorkflowStepVersion.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetWorkflowStepVersion.Response> {
	const response = await api.getStepVersion(
		createConfig(auth),
		toStepVersionParams(params),
		requestOptions,
	);

	return response.data;
}

export namespace GetWorkflowStepHistory {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
		stepPersistentId: WorkflowStep["persistentId"];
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

export async function getWorkflowStepHistory(
	params: GetWorkflowStepHistory.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetWorkflowStepHistory.Response> {
	const response = await api.getStepHistory(
		createConfig(auth),
		toStepParams(params),
		requestOptions,
	);

	return response.data;
}

export namespace GetWorkflowStepInformationContributors {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
		stepPersistentId: WorkflowStep["persistentId"];
	}
	export type Params = PathParams;
	export type Response = Array<User>;
}

export async function getWorkflowStepInformationContributors(
	params: GetWorkflowStepInformationContributors.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetWorkflowStepInformationContributors.Response> {
	const response = await api.getStepInformationContributors(
		createConfig(auth),
		toStepParams(params),
		requestOptions,
	);

	return response.data;
}

export namespace GetWorkflowStepVersionInformationContributors {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
		stepPersistentId: WorkflowStep["persistentId"];
		stepVersionId: WorkflowStep["id"];
	}
	export type Params = PathParams;
	export type Response = Array<User>;
}

export async function getWorkflowStepVersionInformationContributors(
	params: GetWorkflowStepVersionInformationContributors.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetWorkflowStepVersionInformationContributors.Response> {
	const response = await api.getStepVersionInformationContributors(
		createConfig(auth),
		toStepVersionParams(params),
		requestOptions,
	);

	return response.data;
}

export namespace CreateWorkflowStep {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Body = WorkflowStepInput;
	export type Response = WorkflowStep;
}

export async function createWorkflowStep(
	params: CreateWorkflowStep.Params,
	data: CreateWorkflowStep.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreateWorkflowStep.Response> {
	const { persistentId: workflowPersistentId, ...rest } = params;
	const body = workflowStepInputSchema.parse(data);
	const response = await api.createStep(
		createConfig(auth),
		{ ...rest, workflowPersistentId, body },
		requestOptions,
	);

	return response.data;
}

export namespace CreateWorkflowSubStep {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
		stepPersistentId: WorkflowStep["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Body = WorkflowStepInput;
	export type Response = WorkflowStep;
}

export async function createWorkflowSubStep(
	params: CreateWorkflowSubStep.Params,
	data: CreateWorkflowSubStep.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreateWorkflowSubStep.Response> {
	const { persistentId: workflowPersistentId, ...rest } = params;
	const body = workflowStepInputSchema.parse(data);
	const response = await api.createSubstep(
		createConfig(auth),
		{ ...rest, workflowPersistentId, body },
		requestOptions,
	);

	return response.data;
}

export namespace UpdateWorkflowStep {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
		stepPersistentId: WorkflowStep["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
		/** @default true */
		approved?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Body = WorkflowStepInput;
	export type Response = WorkflowStep;
}

export async function updateWorkflowStep(
	params: UpdateWorkflowStep.Params,
	data: UpdateWorkflowStep.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdateWorkflowStep.Response> {
	const body = workflowStepInputSchema.parse(data);
	const response = await api.updateStep(
		createConfig(auth),
		{ ...toStepParams(params), body },
		requestOptions,
	);

	return response.data;
}

export namespace DeleteWorkflowStep {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
		stepPersistentId: WorkflowStep["persistentId"];
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Response = void;
}

export async function deleteWorkflowStep(
	params: DeleteWorkflowStep.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteWorkflowStep.Response> {
	await api.deleteStep(createConfig(auth), toStepParams(params), requestOptions);
}

export namespace DeleteWorkflowStepVersion {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
		stepPersistentId: WorkflowStep["persistentId"];
		stepVersionId: WorkflowStep["id"];
	}
	export type Params = PathParams;
	export type Response = void;
}

export async function deleteWorkflowStepVersion(
	params: DeleteWorkflowStepVersion.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteWorkflowStepVersion.Response> {
	await api.deleteStepVersion(createConfig(auth), toStepVersionParams(params), requestOptions);
}

export namespace RevertWorkflowStepToVersion {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
		stepPersistentId: WorkflowStep["persistentId"];
		stepVersionId: WorkflowStep["id"];
	}
	export type Params = PathParams;
	export type Response = WorkflowStep;
}

export async function revertWorkflowStepToVersion(
	params: RevertWorkflowStepToVersion.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<RevertWorkflowStepToVersion.Response> {
	const response = await api.revertStepVersion(
		createConfig(auth),
		toStepVersionParams(params),
		requestOptions,
	);

	return response.data;
}

export const approveWorkflowStepVersion = revertWorkflowStepToVersion;

export namespace GetMergedWorkflowStep {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
		stepPersistentId: WorkflowStep["persistentId"];
	}
	export interface SearchParams {
		with: Array<WorkflowStep["persistentId"]>;
	}
	export type Params = PathParams & SearchParams;
	export type Response = WorkflowStep;
}

export async function getMergedWorkflowStep(
	params: GetMergedWorkflowStep.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetMergedWorkflowStep.Response> {
	const response = await api.getStepMerge(createConfig(auth), toStepParams(params), requestOptions);

	return response.data;
}

export namespace MergeWorkflowSteps {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
	}
	export interface SearchParams {
		with: Array<WorkflowStep["persistentId"]>;
	}
	export type Params = PathParams & SearchParams;
	export type Body = WorkflowStepInput;
	export type Response = WorkflowStep;
}

export async function mergeWorkflowSteps(
	params: MergeWorkflowSteps.Params,
	data: MergeWorkflowSteps.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<MergeWorkflowSteps.Response> {
	const { persistentId: workflowPersistentId, ...rest } = params;
	const body = workflowStepInputSchema.parse(data);
	const response = await api.mergeSteps(
		createConfig(auth),
		{ ...rest, workflowPersistentId, body },
		requestOptions,
	);

	return response.data;
}

export namespace GetWorkflowStepDiff {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
		stepPersistentId: WorkflowStep["persistentId"];
	}
	export interface SearchParams {
		/** `persistentId` of item to compare with. */
		with: WorkflowStep["persistentId"];
		/** `versionId` of item to compare with. */
		otherVersionId?: WorkflowStep["id"];
	}
	export type Params = PathParams & SearchParams;
	export type Response = ItemsDiff;
}

export async function getWorkflowStepDiff(
	params: GetWorkflowStepDiff.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetWorkflowStepDiff.Response> {
	const response = await api.getStepDiff(createConfig(auth), toStepParams(params), requestOptions);

	/** Unchanged fields are omitted, and never `null`. */
	return response.data as GetWorkflowStepDiff.Response;
}

export namespace GetWorkflowStepVersionDiff {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
		stepPersistentId: WorkflowStep["persistentId"];
		stepVersionId: WorkflowStep["id"];
	}
	export interface SearchParams {
		/** `persistentId` of item to compare with. */
		with: WorkflowStep["persistentId"];
		/** `versionId` of item to compare with. */
		otherVersionId?: WorkflowStep["id"];
	}
	export type Params = PathParams & SearchParams;
	export type Response = ItemsDiff;
}

export async function getWorkflowStepVersionDiff(
	params: GetWorkflowStepVersionDiff.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetWorkflowStepVersionDiff.Response> {
	const response = await api.getStepVersionDiff(
		createConfig(auth),
		toStepVersionParams(params),
		requestOptions,
	);

	/** Unchanged fields are omitted, and never `null`. */
	return response.data as GetWorkflowStepVersionDiff.Response;
}

export namespace GetWorkflowStepSources {
	export interface PathParams {
		persistentId: Workflow["persistentId"];
		stepPersistentId: WorkflowStep["persistentId"];
	}
	export type Params = PathParams;
	export type Response = Array<Source>;
}

export async function getWorkflowStepSources(
	params: GetWorkflowStepSources.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetWorkflowStepSources.Response> {
	const response = await api.getStepSources(
		createConfig(auth),
		toStepParams(params),
		requestOptions,
	);

	return response.data;
}
