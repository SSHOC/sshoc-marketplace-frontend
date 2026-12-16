import * as api from "@acdh-oeaw/api-client-sshoc";
import { z } from "zod";

import type { Actor, ActorRef, ActorRole, ActorRoleRef } from "@/data/sshoc/api/actor";
import type {
	AuthData,
	FacetValue,
	PaginatedRequest,
	PaginatedResponse,
} from "@/data/sshoc/api/common";
import type { Dataset, DatasetInput } from "@/data/sshoc/api/dataset";
import type { MediaDetails, MediaDetailsRef } from "@/data/sshoc/api/media";
import type { Property, PropertyInput } from "@/data/sshoc/api/property";
import type { Publication, PublicationInput } from "@/data/sshoc/api/publication";
import type { SourceBase, SourceRef } from "@/data/sshoc/api/source";
import type { Tool, ToolInput } from "@/data/sshoc/api/tool-or-service";
import type { TrainingMaterial, TrainingMaterialInput } from "@/data/sshoc/api/training-material";
import type { User } from "@/data/sshoc/api/user";
import type { ConceptBase, ConceptRef } from "@/data/sshoc/api/vocabulary";
import type { Workflow } from "@/data/sshoc/api/workflow";
import type { WorkflowStep, WorkflowStepInput } from "@/data/sshoc/api/workflow-step";
import { createConfig } from "@/data/sshoc/lib/client";
import type {
	AllowedRequestOptions,
	BooleanString,
	IsoDateString,
	UrlString,
} from "@/data/sshoc/lib/types";
import {
	itemCommentInputSchema,
	itemRelationInputSchema,
	itemRelationKindInputSchema,
	itemSourceInputSchema,
} from "@/data/sshoc/validation-schemas/item";
import { enumerate } from "@/lib/utils";

export const itemStatus = [
	"draft",
	"ingested",
	"suggested",
	"approved",
	"disapproved",
	"deprecated",
] as const;

export type ItemStatus = (typeof itemStatus)[number];

export function isItemStatus(status: string): status is ItemStatus {
	return itemStatus.includes(status as ItemStatus);
}

export const itemSortOrders = ["score", "label", "modified-on"] as const;

export type ItemSortOrder = (typeof itemSortOrders)[number];

export function isItemSortOrder(sortOrder: string): sortOrder is ItemSortOrder {
	return itemSortOrders.includes(sortOrder as ItemSortOrder);
}

export const itemDraftSortOrders = ["label", "modified-on"] as const;

export type ItemDraftSortOrder = (typeof itemDraftSortOrders)[number];

export function isItemDraftSortOrder(sortOrder: string): sortOrder is ItemDraftSortOrder {
	return itemDraftSortOrders.includes(sortOrder as ItemDraftSortOrder);
}

export const itemFacets = ["activity", "keyword", "source", "language"] as const;

export type ItemFacet = (typeof itemFacets)[number];

export function isItemFacet(facet: string): facet is ItemFacet {
	return itemFacets.includes(facet as ItemFacet);
}

/** ItemContributorDto */
export interface ItemContributor {
	actor: Actor;
	role: ActorRole;
}

/** ItemContributorId */
export interface ItemContributorRef {
	actor: ActorRef;
	role: ActorRoleRef;
}

/** ItemExternalIdDto */
export interface ItemExternalId {
	identifier: string;
	identifierService: ItemSource;
}

/** ItemExternalIdCore */
export interface ItemExternalIdInput {
	identifier: string;
	identifierService: ItemSourceRef;
}

/** ItemSourceDto */
export interface ItemSource {
	code: string;
	label: string;
	ord: number;
	/** Replace `{source-item-id}` with identifier. */
	urlTemplate?: UrlString;
}

/** ItemSourceCore */
export interface ItemSourceInput {
	label: string;
	ord?: number;
	/** Must include `{source-item-id}`. */
	urlTemplate?: UrlString;
}

/** ItemExternalIdId */
export interface ItemSourceRef {
	code: string;
}

/** ItemMediaDto */
export interface ItemMedia {
	info: MediaDetails;
	caption?: string;
	concept?: ConceptBase;
}

/** ItemMediaCore */
export interface ItemMediaInput {
	info: MediaDetailsRef;
	caption?: string;
	concept?: ConceptRef;
}

/** ItemRelatedItemDto */
export interface ItemRelatedItem {
	subject: ItemCore;
	/** Missing when the related item is a draft. */
	object?: ItemCore;
	relation: ItemRelation;
}

/** ItemRelationDto */
export interface ItemRelation {
	code: string;
	label: string;
	inverseOf?: string;
}

/** ItemRelationCore */
export interface ItemRelationInput {
	label: string;
	inverseOf?: string;
	ord?: number;
}

/** ItemRelationId */
export interface ItemRelationRef {
	code: ItemRelation["code"];
}

export interface RelatedItemBase {
	persistentId: string;
	id: number;
	category: ItemCategoryWithWorkflowStep;
	label: string;
	description: string;
	/** Missing when the item is the object of a relation whose type has no inverse. */
	relation?: ItemRelation;
}

export interface RelatedItemMain extends RelatedItemBase {
	category: ItemCategory;
}

export interface RelatedItemWorkflowStep extends RelatedItemBase {
	category: "step";
	workflowId: string;
}

/** RelatedItemDto */
export type RelatedItem = RelatedItemMain | RelatedItemWorkflowStep;

/** RelatedItemCore */
export interface RelatedItemInput {
	persistentId: string;
	/**
	 * Can be missing in form values, which are initialized with `RelatedItem`s. Required by the API, and
	 * therefore by `relatedItemInputSchema`.
	 */
	relation?: ItemRelationRef;
}

/** ItemCommentDto */
export interface ItemComment {
	id: number;
	body: string;
	creator: User;
	dateCreated: IsoDateString;
	dateLastUpdated: IsoDateString;
}

/** ItemCommentCore */
export interface ItemCommentInput {
	body: string;
}

/** SuggestedSearchPhrases */
export interface ItemSearchSuggestion {
	phrase: string;
	suggestions: Array<{
		phrase: string;
		persistentId: string;
	}>;
}

/** User who created an item version, in item details. */
export interface ItemInformationContributor extends Omit<User, "email"> {
	/** Only included for moderators. */
	email?: string;
}

export interface ItemBase {
	persistentId: string;
	id: number;
	category: ItemCategoryWithWorkflowStep;
	label: string;
	version?: string;
	lastInfoUpdate: IsoDateString;
	status: ItemStatus;
	informationContributor: ItemInformationContributor;
	description: string;
	contributors: Array<ItemContributor>;
	properties: Array<Property>;
	externalIds: Array<ItemExternalId>;
	accessibleAt: Array<UrlString>;
	source?: SourceBase;
	sourceItemId?: string;
	relatedItems: Array<RelatedItem>;
	media: Array<ItemMedia>;
	thumbnail?: ItemMedia;
}

export interface ItemBaseInput {
	// category: ItemCategoryWithWorkflowStep
	label: string;
	version?: string;
	description: string;
	contributors?: Array<ItemContributorRef>;
	properties?: Array<PropertyInput>;
	externalIds?: Array<ItemExternalIdInput>;
	accessibleAt?: Array<UrlString>;
	source?: SourceRef;
	sourceItemId?: string;
	relatedItems?: Array<RelatedItemInput>;
	media?: Array<ItemMediaInput>;
	thumbnail?: ItemMediaInput;
}

export type Item = Dataset | Publication | Tool | TrainingMaterial | Workflow;

export type ItemInput = DatasetInput | PublicationInput | ToolInput | TrainingMaterialInput;

export type ItemWithWorkflowStep = Item | WorkflowStep;

export type ItemInputWithWorkflowStep = ItemInput | WorkflowStepInput;

export type ItemCategory = Item["category"];

export type ItemCategoryWithWorkflowStep = ItemWithWorkflowStep["category"];

export const itemCategories = enumerate<ItemCategory>()(
	"dataset",
	"publication",
	"tool-or-service",
	"training-material",
	"workflow",
);

export const itemCategoriesWithWorkflowStep = enumerate<ItemCategoryWithWorkflowStep>()(
	...itemCategories,
	"step",
);

export function isItemCategory(category: string): category is ItemCategory {
	return itemCategories.includes(category as ItemCategory);
}

export function isItemCategoryWithWorkflowStep(
	category: string,
): category is ItemCategoryWithWorkflowStep {
	return itemCategoriesWithWorkflowStep.includes(category as ItemCategoryWithWorkflowStep);
}

type PickSearchResultKeys<T extends ItemWithWorkflowStep> = Pick<
	T,
	| "category"
	| "contributors"
	| "description"
	| "id"
	| "label"
	| "lastInfoUpdate"
	| "persistentId"
	| "properties"
	| "status"
> & {
	/** Derived from `informationContributor.username`. */
	owner: string;
};

/** SearchItem */
export type ItemSearchResult = PickSearchResultKeys<Item>;

/** ItemBasicDto */
export type ItemCore = Pick<
	ItemBase,
	"category" | "id" | "label" | "lastInfoUpdate" | "persistentId" | "version"
>;

/** ItemExtBasicDto */
export type ItemHistoryEntry = Pick<
	ItemBase,
	"category" | "id" | "label" | "lastInfoUpdate" | "persistentId" | "status" | "version"
> & {
	informationContributor: User;
};

export type ContributedItem = Pick<
	ItemBase,
	"category" | "id" | "label" | "lastInfoUpdate" | "persistentId" | "status"
>;

/**
 * @see https://gitlab.gwdg.de/sshoc/sshoc-marketplace-backend/-/issues/127#note_502140
 * @see https://gitlab.gwdg.de/sshoc/sshoc-marketplace-backend/-/issues/152#note_565636
 */
type ItemDiffData<T extends object> = {
	[K in keyof T as T[K] extends Array<unknown> ? K : never]: T[K] extends Array<infer V>
		? Array<V | null>
		: never;
} & {
	/** Unchanged fields are omitted, except `version` and `sourceItemId`. */
	[K in keyof T as T[K] extends Array<unknown> ? never : K]?:
		| T[K]
		| (K extends "sourceItemId" | "version" ? "unaltered" : never);
};

/** Only on datasets, publications and training materials. */
interface ItemDates {
	dateCreated?: IsoDateString;
	dateLastUpdated?: IsoDateString;
}

/** ItemsDifferencesDto */
export interface ItemsDiff {
	equal: boolean;
	item: ItemBase & ItemDates;
	/** Unchanged dates are "0001-01-01T00:00:00+0000". */
	other: ItemDates &
		ItemDiffData<
			Pick<
				ItemBase,
				| "accessibleAt"
				| "contributors"
				| "description"
				| "externalIds"
				| "label"
				| "media"
				| "properties"
				| "relatedItems"
				| "source"
				| "sourceItemId"
				| "thumbnail"
				| "version"
			>
		> &
		Pick<ItemBase, "category" | "id" | "lastInfoUpdate" | "persistentId" | "status"> & {
			informationContributor: User;
		};
}

export namespace ItemSearch {
	export type SearchParams = PaginatedRequest<{
		q?: string;
		categories?: Array<ItemCategoryWithWorkflowStep>;
		/**
		 * All fields indexed in SOLR can be queried.
		 * Dashes in field names need to be replaced with underscores.
		 * Allows query syntax, e.g. `d.status: '(suggested OR ingested)'`.
		 *
		 * @see https://gitlab.gwdg.de/sshoc/sshoc-marketplace-backend/-/issues/102
		 * @see https://gitlab.gwdg.de/sshoc/sshoc-marketplace-backend/-/blob/develop/etc/solr/items/conf/managed-schema#L113-L131
		 */
		/** Exclude<ItemStatus, 'draft'> */
		"d.status"?: string;
		/** Searches on `itemContributor.username`. */
		"d.owner"?: string;
		/** Searches on `source.label`. */
		"d.source"?: string;
		/** Searches on `scontributor.name`. */
		"d.contributor"?: string;
		"d.lastInfoUpdate"?: string;
		/** Searches on `externalIdentifier.id`. */
		"d.externalIdentifier"?: string;
		/** Curation flags. */
		"d.curation-flag-coverage"?: BooleanString;
		"d.curation-flag-description"?: BooleanString;
		"d.curation-flag-merged"?: BooleanString;
		"d.curation-flag-relations"?: BooleanString;
		"d.curation-flag-url"?: BooleanString;
		order?: Array<ItemSortOrder>;
		/** @default false */
		advanced?: boolean;
		/** See `ItemFacet` for allowed facet keys. */
		"f.activity"?: Array<string>;
		"f.keyword"?: Array<string>;
		"f.language"?: Array<string>;
		"f.source"?: Array<string>;
	}> &
		Record<`d.${string}`, string>;
	export type Params = SearchParams;
	export type Response = PaginatedResponse<{
		q?: string;
		order: Array<ItemSortOrder>;
		items: Array<ItemSearchResult>;
		categories: Record<ItemCategoryWithWorkflowStep, FacetValue<{ label: string }>>;
		facets: Record<ItemFacet, Record<string, FacetValue<unknown>>>;
	}>;
}

export async function searchItems(
	params: ItemSearch.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<ItemSearch.Response> {
	const response = await api.searchItems(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace ItemAutocomplete {
	export interface SearchParams {
		q: string;
		category?: ItemCategory;
	}
	export type Params = SearchParams;
	export type Response = ItemSearchSuggestion;
}

export async function autocompleteItems(
	params: ItemAutocomplete.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<ItemAutocomplete.Response> {
	const response = await api.autocompleteItems(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetItemsBySource {
	export interface PathParams {
		sourceId: number;
	}
	export type SearchParams = PaginatedRequest<unknown>;
	export type Params = PathParams & SearchParams;
	export type Response = PaginatedResponse<{
		items: Array<ItemCore>;
	}>;
}

export async function getItemsBySource(
	params: GetItemsBySource.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetItemsBySource.Response> {
	const response = await api.getSourceItems(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetItemsBySourceItem {
	export interface PathParams {
		sourceId: number;
		sourceItemId: string;
	}
	export type SearchParams = PaginatedRequest<unknown>;
	export type Params = PathParams & SearchParams;
	export type Response = PaginatedResponse<{
		items: Array<ItemCore>;
	}>;
}
export async function getItemsBySourceItem(
	params: GetItemsBySourceItem.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetItemsBySourceItem.Response> {
	const response = await api.getSourceItemsBySourceItemId(
		createConfig(auth),
		params,
		requestOptions,
	);

	return response.data;
}

export namespace GetDraftItems {
	export type SearchParams = PaginatedRequest<{
		order?: ItemDraftSortOrder;
	}>;
	export type Params = SearchParams;
	export type Response = PaginatedResponse<{
		items: Array<ItemCore>;
	}>;
}

export async function getDraftItems(
	params: GetDraftItems.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetDraftItems.Response> {
	const response = await api.getDraftItems(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetItemRelations {
	export type SearchParams = PaginatedRequest<unknown>;
	export type Params = SearchParams;
	export type Response = PaginatedResponse<{ itemRelations: Array<ItemRelation> }>;
}

export async function getItemRelations(
	params: GetItemRelations.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetItemRelations.Response> {
	const response = await api.getItemRelations(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace CreateItemRelation {
	export interface PathParams {
		subjectId: string;
		objectId: string;
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Body = ItemRelationRef;
	export type Response = ItemRelatedItem;
}

export async function createItemRelation(
	params: CreateItemRelation.Params,
	data: CreateItemRelation.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreateItemRelation.Response> {
	const body = itemRelationInputSchema.parse(data);
	const response = await api.createItemRelatedItem(
		createConfig(auth),
		{ ...params, body },
		requestOptions,
	);

	return response.data;
}

export namespace DeleteItemRelation {
	export interface PathParams {
		subjectId: string;
		objectId: string;
	}
	export interface SearchParams {
		/** @default false */
		draft?: boolean;
	}
	export type Params = PathParams & SearchParams;
	export type Response = void;
}

export async function deleteItemRelation(
	params: DeleteItemRelation.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteItemRelation.Response> {
	await api.deleteItemRelatedItem(createConfig(auth), params, requestOptions);
}

export namespace GetItemRelationKind {
	export interface PathParams {
		code: string;
	}
	export type Params = PathParams;
	export type Response = ItemRelation;
}

export async function getItemRelationKind(
	params: GetItemRelationKind.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetItemRelationKind.Response> {
	const response = await api.getItemRelation(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace CreateItemRelationKind {
	export type Body = ItemRelationInput & { code: string };
	export type Response = ItemRelation;
}

export async function createItemRelationKind(
	data: CreateItemRelationKind.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreateItemRelationKind.Response> {
	const body = itemRelationKindInputSchema.and(z.object({ code: z.string() })).parse(data);
	const response = await api.createItemRelation(createConfig(auth), { body }, requestOptions);

	return response.data;
}

export namespace UpdateItemRelationKind {
	export interface PathParams {
		code: string;
	}
	export type Params = PathParams;
	export type Body = ItemRelationInput;
	export type Response = ItemRelation;
}

export async function updateItemRelationKind(
	params: UpdateItemRelationKind.Params,
	data: UpdateItemRelationKind.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdateItemRelationKind.Response> {
	const body = itemRelationKindInputSchema.parse(data);
	const response = await api.updateItemRelation(
		createConfig(auth),
		{ ...params, body: { ...body, code: params.code } },
		requestOptions,
	);

	return response.data;
}

export namespace DeleteItemRelationKind {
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

export async function deleteItemRelationKind(
	params: DeleteItemRelationKind.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteItemRelationKind.Response> {
	await api.deleteItemRelation(createConfig(auth), params, requestOptions);
}

export namespace GetItemComments {
	export interface PathParams {
		itemId: string;
	}
	export type Params = PathParams;
	export type Response = Array<ItemComment>;
}

export async function getItemComments(
	params: GetItemComments.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetItemComments.Response> {
	const response = await api.getItemComments(
		createConfig(auth),
		{ persistentId: params.itemId },
		requestOptions,
	);

	return response.data;
}

export namespace CreateItemComment {
	export interface PathParams {
		itemId: string;
	}
	export type Params = PathParams;
	export type Body = ItemCommentInput;
	export type Response = ItemComment;
}

export async function createItemComment(
	params: CreateItemComment.Params,
	data: CreateItemComment.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreateItemComment.Response> {
	const body = itemCommentInputSchema.parse(data);
	const response = await api.createItemComment(
		createConfig(auth),
		{ persistentId: params.itemId, body },
		requestOptions,
	);

	return response.data;
}

export namespace UpdateItemComment {
	export interface PathParams {
		itemId: string;
		id: number;
	}
	export type Params = PathParams;
	export type Body = ItemCommentInput;
	export type Response = ItemComment;
}

export async function updateItemComment(
	params: UpdateItemComment.Params,
	data: UpdateItemComment.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdateItemComment.Response> {
	const body = itemCommentInputSchema.parse(data);
	const response = await api.updateItemComment(
		createConfig(auth),
		{ persistentId: params.itemId, id: params.id, body },
		requestOptions,
	);

	return response.data;
}

export namespace DeleteItemComment {
	export interface PathParams {
		itemId: string;
		id: number;
	}
	export type Params = PathParams;
	export type Response = void;
}

export async function deleteItemComment(
	params: DeleteItemComment.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteItemComment.Response> {
	await api.deleteItemComment(
		createConfig(auth),
		{ persistentId: params.itemId, id: params.id },
		requestOptions,
	);
}

export namespace GetLastItemComments {
	export interface PathParams {
		itemId: string;
	}
	export type Params = PathParams;
	export type Response = Array<ItemComment>;
}

export async function getLastItemComments(
	params: GetLastItemComments.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetLastItemComments.Response> {
	const response = await api.getLatestItemComments(
		createConfig(auth),
		{ persistentId: params.itemId },
		requestOptions,
	);

	return response.data;
}

export namespace GetItemSources {
	export type Response = Array<ItemSource>;
}

export async function getItemSources(
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetItemSources.Response> {
	const response = await api.getItemSources(createConfig(auth), undefined, requestOptions);

	return response.data;
}

export namespace GetItemSource {
	export interface PathParams {
		code: string;
	}
	export type Params = PathParams;
	export type Response = ItemSource;
}

export async function getItemSource(
	params: GetItemSource.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetItemSource.Response> {
	const response = await api.getItemSource(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace CreateItemSource {
	export type Body = ItemSourceInput & { code: string };
	export type Response = ItemSource;
}

export async function createItemSource(
	data: CreateItemSource.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreateItemSource.Response> {
	const body = itemSourceInputSchema.and(z.object({ code: z.string() })).parse(data);
	const response = await api.createItemSource(createConfig(auth), { body }, requestOptions);

	return response.data;
}

export namespace UpdateItemSource {
	export interface PathParams {
		code: string;
	}
	export type Params = PathParams;
	export type Body = ItemSourceInput;
	export type Response = ItemSource;
}

export async function updateItemSource(
	params: UpdateItemSource.Params,
	data: UpdateItemSource.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdateItemSource.Response> {
	const body = itemSourceInputSchema.parse(data);
	const response = await api.updateItemSource(
		createConfig(auth),
		{ ...params, body: { ...body, code: params.code } },
		requestOptions,
	);

	return response.data;
}

export namespace DeleteItemSource {
	export interface PathParams {
		code: string;
	}
	export type Params = PathParams;
	export type Response = void;
}

export async function deleteItemSource(
	params: DeleteItemSource.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteItemSource.Response> {
	await api.deleteItemSource(createConfig(auth), params, requestOptions);
}

export namespace GetItemCategories {
	export type Response = Record<ItemCategoryWithWorkflowStep, string>;
}

export async function getItemCategories(
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetItemCategories.Response> {
	const response = await api.getItemCategories(createConfig(auth), undefined, requestOptions);

	return response.data;
}

export namespace GetContributedItems {
	export type SearchParams = PaginatedRequest<{
		order?: "label" | "modified-on";
	}>;
	export type Params = SearchParams;
	/** The API responds with `null` without authentication. */
	export type Response = PaginatedResponse<{ items: Array<ContributedItem> }> | null;
}

export async function getContributedItems(
	params: GetContributedItems.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetContributedItems.Response> {
	const response = await api.getContributedItems(createConfig(auth), params, requestOptions);

	return response.data;
}
