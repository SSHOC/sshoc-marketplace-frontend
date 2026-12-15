import * as api from "@acdh-oeaw/api-client-sshoc";

import type {
	AuthData,
	FacetValue,
	PaginatedRequest,
	PaginatedResponse,
} from "@/data/sshoc/api/common";
import type { PropertyTypeRef } from "@/data/sshoc/api/property";
import { createConfig } from "@/data/sshoc/lib/client";
import type { AllowedRequestOptions, BooleanString, UrlString } from "@/data/sshoc/lib/types";
import {
	conceptCreateInputSchema,
	conceptInputSchema,
} from "@/data/sshoc/validation-schemas/vocabulary";

export const conceptSortOrders = ["score", "label"] as const;

export type ConceptSortOrder = (typeof conceptSortOrders)[number];

export function isConceptSortOrder(sortOrder: string): sortOrder is ConceptSortOrder {
	return conceptSortOrders.includes(sortOrder as ConceptSortOrder);
}

/** VocabularyBasicDto */
export interface VocabularyBase {
	code: string;
	label: string;
	accessibleAt?: UrlString;
	scheme: string;
	namespace: string;
	closed: boolean;
}

/** VocabularyDto */
export interface Vocabulary extends VocabularyBase {
	description?: string;
	conceptResults: PaginatedResponse<{ concepts: Array<Concept> }>;
}

/** VocabularyId */
export interface VocabularyRef {
	code: string;
}

/** ConceptBasicDto */
export interface ConceptBase {
	code: string;
	vocabulary: VocabularyBase;
	label: string;
	notation: string;
	definition?: string;
	uri: UrlString;
	candidate: boolean;
}

/** ConceptDto */
export interface Concept {
	code: string;
	vocabulary: VocabularyBase;
	label: string;
	notation: string;
	definition?: string;
	uri: UrlString;
	candidate: boolean;
	relatedConcepts: Array<RelatedConcept>;
}

/** ConceptCore */
export interface ConceptInput {
	label: string;
	notation?: string;
	definition?: string;
	uri?: UrlString;
	relatedConcepts?: Array<RelatedConceptInput>;
}

/** ConceptId */
export interface ConceptRef {
	/** Not actually required, even though it is in the OpenAPI schema. */
	// code: string
	/** Not actually required, even though it is in the OpenAPI schema. */
	// vocabulary: VocabularyRef
	uri: UrlString;
}

/** RelatedConceptDto */
export interface RelatedConcept {
	code: string;
	vocabulary: VocabularyBase;
	label: string;
	notation: string;
	definition?: string;
	uri: UrlString;
	relation: ConceptRelation;
	candidate: boolean;
}

export interface RelatedConceptInput {
	code: string;
	vocabulary: VocabularyRef;
	uri?: UrlString;
	relation: ConceptRelationRef;
}

/** ConceptRelationDto */
export interface ConceptRelation {
	code: string;
	label: string;
}

/** ConceptRelationId */
export interface ConceptRelationRef {
	code: string;
}

/** SearchConcept */
export interface ConceptSearchResult {
	code: string;
	vocabulary: VocabularyRef;
	label: string;
	notation: string;
	definition?: string;
	uri: UrlString;
	types: Array<PropertyTypeRef>;
	candidate: boolean;
}

export namespace GetVocabularies {
	export type SearchParams = PaginatedRequest<unknown>;
	export type Params = SearchParams;
	export type Response = PaginatedResponse<{
		vocabularies: Array<VocabularyBase>;
	}>;
}

export async function getVocabularies(
	params: GetVocabularies.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetVocabularies.Response> {
	const response = await api.getVocabularies(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetVocabulary {
	export interface PathParams {
		code: string;
	}
	export type SearchParams = PaginatedRequest<unknown>;
	export type Params = PathParams & SearchParams;
	export type Response = Vocabulary;
}

export async function getVocabulary(
	params: GetVocabulary.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetVocabulary.Response> {
	const response = await api.getVocabulary(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace CreateVocabulary {
	export interface PathParams {
		code: string;
	}
	export interface SearchParams {
		/** @default false */
		closed?: boolean;
	}
	export type Params = PathParams & SearchParams;
	/** Skos vocabulary in turtle format. */
	export type Body = Blob;
	export type Response = VocabularyBase;
}

export async function createVocabulary(
	params: CreateVocabulary.Params,
	data: CreateVocabulary.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreateVocabulary.Response> {
	const response = await api.createVocabulary(
		createConfig(auth),
		{ ...params, file: data },
		requestOptions,
	);

	return response.data;
}

export namespace UpdateVocabulary {
	export interface PathParams {
		code: string;
	}
	export interface SearchParams {
		/** @default false */
		force?: boolean;
		/** @default false */
		closed?: boolean;
	}
	export type Params = PathParams & SearchParams;
	/** Skos vocabulary in turtle format. */
	export type Body = Blob;
	export type Response = VocabularyBase;
}

export async function updateVocabulary(
	params: UpdateVocabulary.Params,
	data: UpdateVocabulary.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdateVocabulary.Response> {
	const response = await api.updateVocabulary(
		createConfig(auth),
		{ ...params, file: data },
		requestOptions,
	);

	return response.data;
}

export namespace DeleteVocabulary {
	export interface PathParams {
		code: string;
	}
	export interface SearchParams {
		/** @default false */
		force?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Response = void;
}

export async function deleteVocabulary(
	params: DeleteVocabulary.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteVocabulary.Response> {
	await api.deleteVocabulary(createConfig(auth), params, requestOptions);
}

export namespace SetVocabularyOpen {
	export interface PathParams {
		code: string;
	}
	export type Params = PathParams;
	export type Response = VocabularyBase;
}

export async function setVocabularyOpen(
	params: SetVocabularyOpen.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<SetVocabularyOpen.Response> {
	const response = await api.openVocabulary(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace SetVocabularyClosed {
	export interface PathParams {
		code: string;
	}
	export type Params = PathParams;
	export type Response = VocabularyBase;
}

export async function setVocabularyClosed(
	params: SetVocabularyClosed.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<SetVocabularyClosed.Response> {
	const response = await api.closeVocabulary(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetConcept {
	export interface PathParams {
		vocabularyCode: string;
		code: string;
	}
	export type Params = PathParams;
	export type Response = Concept;
}

export async function getConcept(
	params: GetConcept.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetConcept.Response> {
	const response = await api.getConcept(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace CreateConcept {
	export interface PathParams {
		vocabularyCode: string;
	}
	export interface SearchParams {
		/** @default true */
		candidate?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Body = ConceptInput & { code: string };
	export type Response = Concept;
}

export async function createConcept(
	params: CreateConcept.Params,
	data: CreateConcept.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreateConcept.Response> {
	const body = conceptCreateInputSchema.parse(data);
	const response = await api.createConcept(createConfig(auth), { ...params, body }, requestOptions);

	return response.data;
}

export namespace UpdateConcept {
	export interface PathParams {
		vocabularyCode: string;
		code: string;
	}
	export type Params = PathParams;
	export type Body = ConceptInput;
	export type Response = Concept;
}

export async function updateConcept(
	params: UpdateConcept.Params,
	data: UpdateConcept.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdateConcept.Response> {
	const body = conceptInputSchema.parse(data);
	const response = await api.updateConcept(
		createConfig(auth),
		{ ...params, body: { ...body, code: params.code } },
		requestOptions,
	);

	return response.data;
}

export namespace DeleteConcept {
	export interface PathParams {
		vocabularyCode: string;
		code: string;
	}
	export interface SearchParams {
		/** @default false */
		force?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Response = void;
}

export async function deleteConcept(
	params: DeleteConcept.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteConcept.Response> {
	await api.deleteConcept(createConfig(auth), params, requestOptions);
}

export const rejectSuggestedConcept = deleteConcept;

export namespace CommitSuggestedConcept {
	export interface PathParams {
		vocabularyCode: string;
		code: string;
	}
	export type Params = PathParams;
	export type Response = Concept;
}

export async function commitSuggestedConcept(
	params: CommitSuggestedConcept.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CommitSuggestedConcept.Response> {
	const response = await api.commitConcept(createConfig(auth), params, requestOptions);

	return response.data;
}

export const approveSuggestedConcept = commitSuggestedConcept;

export namespace MergeConcepts {
	export interface PathParams {
		vocabularyCode: string;
		code: string;
	}
	export interface SearchParams {
		with: Array<string>;
	}
	export type Params = PathParams & SearchParams;
	export type Response = Concept;
}

export async function mergeConcepts(
	params: MergeConcepts.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<MergeConcepts.Response> {
	const response = await api.mergeConcepts(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetConceptRelations {
	export type Response = Array<ConceptRelation>;
}

export async function getConceptRelations(
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetConceptRelations.Response> {
	const response = await api.getConceptRelations(createConfig(auth), undefined, requestOptions);

	return response.data;
}

export namespace SearchConcepts {
	export type SearchParams = PaginatedRequest<{
		q?: string;
		order?: ConceptSortOrder;
		types?: Array<string>;
		"f.candidate"?: Array<BooleanString>;
		/** @default false */
		advanced?: boolean;
	}>;
	export type Params = SearchParams;
	export type Response = PaginatedResponse<{
		q?: string;
		concepts: Array<ConceptSearchResult>;
		types: Record<string, FacetValue<{ code: string; label: string }>>;
		facets: { candidate: Partial<Record<BooleanString, FacetValue<unknown>>> };
	}>;
}

export async function searchConcepts(
	params: SearchConcepts.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<SearchConcepts.Response> {
	const response = await api.searchConcepts(createConfig(auth), params, requestOptions);

	return response.data;
}
