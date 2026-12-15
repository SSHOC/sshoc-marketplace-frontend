import * as api from "@acdh-oeaw/api-client-sshoc";

import type { AuthData, PaginatedRequest, PaginatedResponse } from "@/data/sshoc/api/common";
import type {
	ConceptBase,
	ConceptRef,
	Vocabulary,
	VocabularyBase,
} from "@/data/sshoc/api/vocabulary";
import { createConfig } from "@/data/sshoc/lib/client";
import type { AllowedRequestOptions } from "@/data/sshoc/lib/types";
import {
	propertyTypeCreateInputSchema,
	propertyTypeInputSchema,
} from "@/data/sshoc/validation-schemas/property";

export const propertyTypeType = [
	"concept",
	"string",
	"url",
	"int",
	"float",
	"date",
	"boolean",
] as const;

export type PropertyTypeType = (typeof propertyTypeType)[number];

export interface PropertyBase {
	type: ItemPropertyTypeScalar | PropertyTypeConcept;
}

export interface PropertyConcept extends PropertyBase {
	type: PropertyTypeConcept;
	concept: ConceptBase;
}

export interface PropertyScalar extends PropertyBase {
	type: ItemPropertyTypeScalar;
	value: string;
}

/** PropertyDto */
export type Property = PropertyConcept | PropertyScalar;

export function isPropertyConcept(property: Property): property is PropertyConcept {
	return property.type.type === "concept";
}

export function isPropertyScalar(property: Property): property is PropertyScalar {
	return property.type.type !== "concept";
}

export interface PropertyTypeScalarRef extends PropertyTypeRef {
	type: Exclude<PropertyTypeType, "concept">;
}

export interface PropertyTypeConceptRef extends PropertyTypeRef {
	type: "concept";
}

export interface PropertyInputBase {
	type: PropertyTypeRef;
}

export interface PropertyConceptInput extends PropertyInputBase {
	type: PropertyTypeConceptRef;
	concept: ConceptRef;
}

export interface PropertyScalarInput extends PropertyInputBase {
	type: PropertyTypeScalarRef;
	value: string;
}

/** PropertyCore */
export type PropertyInput = PropertyConceptInput | PropertyScalarInput;

export interface PropertyTypeBase {
	code: string;
	label: string;
	type: PropertyTypeType;
	groupName?: string;
	hidden: boolean;
	ord: number;
}

export interface PropertyTypeConcept extends PropertyTypeBase {
	type: "concept";
	allowedVocabularies: Array<VocabularyBase>;
}

export interface PropertyTypeScalar extends PropertyTypeBase {
	type: Exclude<PropertyTypeType, "concept">;
	/** Only meaningful for concept-based property types, otherwise usually empty. */
	allowedVocabularies: Array<VocabularyBase>;
}

/** Property type of a `PropertyScalar`. */
export interface ItemPropertyTypeScalar extends Omit<PropertyTypeScalar, "allowedVocabularies"> {
	/** Missing in item details, empty in search results. */
	allowedVocabularies?: Array<VocabularyBase>;
}

/** PropertyTypeDto */
export type PropertyType = PropertyTypeConcept | PropertyTypeScalar;

/** PropertyTypeCore */
export interface PropertyTypeInput {
	label: string;
	/** Optional in PUT, required in POST. */
	type: PropertyTypeType;
	groupName?: string;
	hidden?: boolean;
	ord?: number;
	/**
	 * Only for concept-based property types. Currently not required when creating one, but should be
	 * populated later.
	 */
	allowedVocabularies?: Array<Vocabulary["code"]>;
}

/** PropertyTypeId */
export interface PropertyTypeRef {
	code: string;
}

/** PropertyTypeReorder */
export interface PropertyTypeReorder {
	code: string;
	ord: number;
}

/** PropertyTypesReordering */
export interface PropertyTypesReordering {
	shifts: Array<PropertyTypeReorder>;
}

export namespace GetPropertyTypes {
	export type SearchParams = PaginatedRequest<{
		q?: string;
	}>;
	export type Params = SearchParams;
	export type Response = PaginatedResponse<{
		propertyTypes: Array<PropertyType>;
	}>;
}

export async function getPropertyTypes(
	params: GetPropertyTypes.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetPropertyTypes.Response> {
	const response = await api.getPropertyTypes(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetPropertyType {
	export interface PathParams {
		code: string;
	}
	export type Params = PathParams;
	export type Response = PropertyType;
}

export async function getPropertyType(
	params: GetPropertyType.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetPropertyType.Response> {
	const response = await api.getPropertyType(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace CreatePropertyType {
	export type Body = PropertyTypeInput & { code: string };
	export type Response = PropertyType;
}

export async function createPropertyType(
	data: CreatePropertyType.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreatePropertyType.Response> {
	const body = propertyTypeCreateInputSchema.parse(data);
	const response = await api.createPropertyType(createConfig(auth), { body }, requestOptions);

	return response.data;
}

export namespace UpdatePropertyType {
	export interface PathParams {
		code: string;
	}
	export type Params = PathParams;
	export type Body = PropertyTypeInput;
	export type Response = PropertyType;
}

export async function updatePropertyType(
	params: UpdatePropertyType.Params,
	data: UpdatePropertyType.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdatePropertyType.Response> {
	const body = propertyTypeInputSchema.parse(data);
	const response = await api.updatePropertyType(
		createConfig(auth),
		{ ...params, body },
		requestOptions,
	);

	return response.data;
}

export namespace DeletePropertyType {
	export type PathParams = {
		code: string;
	};
	export type SearchParams = {
		/** @default false */
		force?: boolean;
	};
	export type Params = PathParams & SearchParams;
	export type Response = void;
}

export async function deletePropertyType(
	params: DeletePropertyType.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeletePropertyType.Response> {
	await api.deletePropertyType(createConfig(auth), params, requestOptions);
}

export namespace ReorderPropertyTypes {
	export type Body = PropertyTypesReordering;
	export type Response = void;
}

export async function reorderPropertyTypes(
	data: ReorderPropertyTypes.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<ReorderPropertyTypes.Response> {
	await api.reorderPropertyTypes(createConfig(auth), { body: data }, requestOptions);
}
