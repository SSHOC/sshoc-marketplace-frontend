import * as api from "@acdh-oeaw/api-client-sshoc";
import { z } from "zod";

import type { AuthData, PaginatedRequest, PaginatedResponse } from "@/data/sshoc/api/common";
import { createConfig } from "@/data/sshoc/lib/client";
import type {
	AllowedRequestOptions,
	EmailString,
	IsoDateString,
	JsonString,
	UrlString,
} from "@/data/sshoc/lib/types";
import {
	actorInputSchema,
	actorRoleInputSchema,
	actorSourceInputSchema,
} from "@/data/sshoc/validation-schemas/actor";

export const actorSortOrders = ["score", "name"] as const;

export type ActorSortOrder = (typeof actorSortOrders)[number];

export function isActorSortOrder(sortOrder: string): sortOrder is ActorSortOrder {
	return actorSortOrders.includes(sortOrder as ActorSortOrder);
}

/** ActorDto */
export interface Actor {
	id: number;
	name: string;
	externalIds: Array<ActorExternalId>;
	website?: UrlString;
	email?: EmailString;
	affiliations: Array<Actor>;
}

/** ActorCore */
export interface ActorInput {
	name: string;
	externalIds?: Array<ActorExternalIdInput>;
	website?: UrlString;
	email?: EmailString;
	affiliations?: Array<ActorRef>;
}

/** ActorId */
export interface ActorRef {
	id: number;
}

/** ActorExternalIdDto */
export interface ActorExternalId {
	identifierService: ActorSource;
	identifier: string;
}

/** ActorExternalIdCore */
export interface ActorExternalIdInput {
	identifierService: ActorSourceRef;
	identifier: string;
}

/** ActorSourceDto */
export interface ActorSource {
	code: string;
	label: string;
	ord: number;
	/** Replace `{source-actor-id}` with identifier. */
	urlTemplate?: UrlString;
}

/** ActorSourceCore */
export interface ActorSourceInput {
	label: string;
	ord?: number;
	/** Must include `{source-actor-id}`. */
	urlTemplate?: UrlString;
}

/** ActorSourceId */
export interface ActorSourceRef {
	code: string;
}

/** ActorRoleDto */
export interface ActorRole {
	code: string;
	label: string;
	ord: number;
}

/** ActorRoleCore */
export interface ActorRoleInput {
	label: string;
	ord?: number;
}

/** ActorRoleId */
export interface ActorRoleRef {
	code: string;
}

/** ActorHistoryDto */
export interface ActorHistoryEntry {
	id: number;
	actor: ActorInput;
	dateCreated: IsoDateString;
	/** JSON serialization of merged-in actor. */
	history: JsonString;
}

/** SearchActor */
export interface ActorSearchResult {
	id: number;
	name: string;
	externalIds: Array<ActorExternalId>;
	website?: UrlString;
	email?: EmailString;
	affiliations: Array<Actor>;
}

export namespace GetActors {
	export type SearchParams = PaginatedRequest<unknown>;
	export type Params = SearchParams;
	export type Response = PaginatedResponse<{
		actors: Array<Actor>;
	}>;
}

export async function getActors(
	params: GetActors.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetActors.Response> {
	const response = await api.getActors(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetActor {
	export interface PathParams {
		id: Actor["id"];
	}
	export interface SearchParams {
		/** @default false */
		items?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Response = Actor;
}

export async function getActor(
	params: GetActor.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetActor.Response> {
	const response = await api.getActor(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace CreateActor {
	export type Body = ActorInput;
	export type Response = Actor;
}

export async function createActor(
	data: CreateActor.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreateActor.Response> {
	const body = actorInputSchema.parse(data);
	const response = await api.createActor(createConfig(auth), { body }, requestOptions);

	return response.data;
}

export namespace UpdateActor {
	export interface PathParams {
		id: Actor["id"];
	}
	export type Params = PathParams;
	export type Body = ActorInput;
	export type Response = Actor;
}

export async function updateActor(
	params: UpdateActor.Params,
	data: UpdateActor.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdateActor.Response> {
	const body = actorInputSchema.parse(data);
	const response = await api.updateActor(createConfig(auth), { ...params, body }, requestOptions);

	return response.data;
}

export namespace DeleteActor {
	export interface PathParams {
		id: Actor["id"];
	}
	export type Params = PathParams;
	export type Response = void;
}

export async function deleteActor(
	params: DeleteActor.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteActor.Response> {
	await api.deleteActor(createConfig(auth), params, requestOptions);
}

export namespace MergeActors {
	export interface PathParams {
		id: Actor["id"];
	}
	export interface SearchParams {
		with: Array<Actor["id"]>;
	}
	export type Params = PathParams & SearchParams;
	export type Response = Actor;
}

export async function mergeActors(
	params: MergeActors.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<MergeActors.Response> {
	const response = await api.mergeActors(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetActorHistory {
	export interface PathParams {
		id: Actor["id"];
	}
	export type Params = PathParams;
	export type Response = Array<ActorHistoryEntry>;
}

/**
 * Note: This only records the history of actor *merges*, not edits.
 */
export async function getActorHistory(
	params: GetActorHistory.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetActorHistory.Response> {
	const response = await api.getActorHistory(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace SearchActors {
	export type SearchParams = PaginatedRequest<{
		q?: string;
		order?: ActorSortOrder;
		"d.name"?: string;
		"d.email"?: string;
		"d.website"?: UrlString;
		"d.external-identifier"?: string;
		/** @default false */
		advanced?: boolean;
	}>;
	export type Params = SearchParams;
	export type Response = PaginatedResponse<{
		q?: string;
		actors: Array<ActorSearchResult>;
	}>;
}

export async function searchActors(
	params: SearchActors.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<SearchActors.Response> {
	const response = await api.searchActors(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetActorSources {
	export type Response = Array<ActorSource>;
}

export async function getActorSources(
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetActorSources.Response> {
	const response = await api.getActorSources(createConfig(auth), undefined, requestOptions);

	return response.data;
}

export namespace GetActorSource {
	export interface PathParams {
		code: ActorSource["code"];
	}
	export type Params = PathParams;
	export type Response = ActorSource;
}

export async function getActorSource(
	params: GetActorSource.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetActorSource.Response> {
	const response = await api.getActorSource(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace CreateActorSource {
	export type Body = ActorSourceInput & { code: string };
	export type Response = ActorSource;
}

export async function createActorSource(
	data: CreateActorSource.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreateActorSource.Response> {
	const body = actorSourceInputSchema.and(z.object({ code: z.string() })).parse(data);
	const response = await api.createActorSource(createConfig(auth), { body }, requestOptions);

	return response.data;
}

export namespace UpdateActorSource {
	export interface PathParams {
		code: ActorSource["code"];
	}
	export type Params = PathParams;
	export type Body = ActorSourceInput;
	export type Response = ActorSource;
}

export async function updateActorSource(
	params: UpdateActorSource.Params,
	data: UpdateActorSource.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdateActorSource.Response> {
	const body = actorSourceInputSchema.parse(data);
	const response = await api.updateActorSource(
		createConfig(auth),
		{ ...params, body: { ...body, code: params.code } },
		requestOptions,
	);

	return response.data;
}

export namespace DeleteActorSource {
	export interface PathParams {
		code: ActorSource["code"];
	}
	export type Params = PathParams;
	export type Response = void;
}

export async function deleteActorSource(
	params: DeleteActorSource.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteActorSource.Response> {
	await api.deleteActorSource(createConfig(auth), params, requestOptions);
}

export namespace GetActorRoles {
	export type Response = Array<ActorRole>;
}

export async function getActorRoles(
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetActorRoles.Response> {
	const response = await api.getActorRoles(createConfig(auth), undefined, requestOptions);

	return response.data;
}

export namespace GetActorRole {
	export interface PathParams {
		code: ActorRole["code"];
	}
	export type Params = PathParams;
	export type Response = ActorRole;
}

export async function getActorRole(
	params: GetActorRole.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetActorRole.Response> {
	const response = await api.getActorRole(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace CreateActorRole {
	export type Body = ActorRoleInput & { code: string };
	export type Response = ActorRole;
}

export async function createActorRole(
	data: CreateActorRole.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreateActorRole.Response> {
	const body = actorRoleInputSchema.and(z.object({ code: z.string() })).parse(data);
	const response = await api.createActorRole(createConfig(auth), { body }, requestOptions);

	return response.data;
}

export namespace UpdateActorRole {
	export interface PathParams {
		code: ActorRole["code"];
	}
	export type Params = PathParams;
	export type Body = ActorRoleInput;
	export type Response = ActorRole;
}

export async function updateActorRole(
	params: UpdateActorRole.Params,
	data: UpdateActorRole.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdateActorRole.Response> {
	const body = actorRoleInputSchema.parse(data);
	const response = await api.updateActorRole(
		createConfig(auth),
		{ ...params, body: { ...body, code: params.code } },
		requestOptions,
	);

	return response.data;
}

export namespace DeleteActorRole {
	export interface PathParams {
		code: ActorRole["code"];
	}
	export type Params = PathParams;
	export type Response = void;
}

export async function deleteActorRole(
	params: DeleteActorRole.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteActorRole.Response> {
	await api.deleteActorRole(createConfig(auth), params, requestOptions);
}
