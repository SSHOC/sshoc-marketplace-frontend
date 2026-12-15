import * as api from "@acdh-oeaw/api-client-sshoc";
import { z } from "zod";

import type { AuthData } from "@/data/sshoc/api/common";
import { createConfig, createUrl } from "@/data/sshoc/lib/client";
import type { AllowedRequestOptions, UrlString } from "@/data/sshoc/lib/types";
import {
	mediaLocationInputSchema,
	mediaSourceInputSchema,
} from "@/data/sshoc/validation-schemas/media";

export const mediaCategories = ["image", "video", "embed", "object", "thumbnail"] as const;

export type MediaCategory = (typeof mediaCategories)[number];

export interface MediaDetailsBase {
	mediaId: string;
	category: MediaCategory;
	/** Missing when the API cannot determine it. */
	mimeType?: string;
	hasThumbnail: boolean;
}

export interface MediaDetailsFile extends MediaDetailsBase {
	filename: string;
}

export interface MediaDetailsUrl extends MediaDetailsBase {
	location: MediaLocation;
}

/** MediaDetails */
export type MediaDetails = MediaDetailsFile | MediaDetailsUrl;

export function isMediaDetailsFile(media: MediaDetails): media is MediaDetailsFile {
	return "filename" in media;
}

export function isMediaDetailsUrl(media: MediaDetails): media is MediaDetailsUrl {
	return "location" in media;
}

/** MediaDetailsId */
export interface MediaDetailsRef {
	mediaId: string;
}

/** MediaLocation */
export interface MediaLocation {
	sourceUrl: UrlString;
}

export interface MediaLocationInput {
	sourceUrl: UrlString;
}

/** MediaUploadInfo */
export interface MediaUploadInfo {
	mediaId: string;
	/** Missing when the first chunk had none. */
	filename?: string;
	/** Missing when the first chunk had none. */
	mimeType?: string;
	nextChunkNo: number;
}

/** MediaSourceDto */
export interface MediaSource {
	code: string;
	serviceUrl: UrlString;
	mediaCategory: MediaCategory;
	ord: number;
}

/** MediaSourceCore */
export interface MediaSourceInput {
	serviceUrl: UrlString;
	mediaCategory: MediaCategory;
	ord?: number;
}

export namespace UploadMediaChunk {
	export type SearchParams = {
		/** Starts at 0. */
		no: number;
	} & (
		| {
				/** Name of the media file. */
				filename?: string;
				mediaId?: undefined;
		  }
		| {
				filename?: never;
				/** Required on every but the first chunk. */
				mediaId: string;
		  }
	);
	export type Params = SearchParams;
	export type Body = Blob;
	export type Response = MediaUploadInfo;
}

export async function uploadMediaChunk(
	params: UploadMediaChunk.Params,
	data: UploadMediaChunk.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UploadMediaChunk.Response> {
	const response = await api.uploadMediaChunk(
		createConfig(auth),
		{ ...params, chunk: data },
		requestOptions,
	);

	return response.data;
}

export namespace UploadMediaChunksComplete {
	export interface PathParams {
		/** Returned from the `/media/upload/chunk` endpoint. */
		mediaId: string;
	}
	export interface SearchParams {
		filename?: string;
	}
	export type Params = PathParams & SearchParams;
	export type Response = MediaDetails;
}

export async function uploadMediaChunksComplete(
	params: UploadMediaChunksComplete.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UploadMediaChunksComplete.Response> {
	const response = await api.completeMediaUpload(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace UploadMedia {
	export type Body = File;
	export type Response = MediaDetails;
}

export async function uploadMedia(
	data: UploadMedia.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UploadMedia.Response> {
	const response = await api.uploadMedia(createConfig(auth), { file: data }, requestOptions);

	return response.data;
}

export namespace ImportMedia {
	export type Body = MediaLocationInput;
	export type Response = MediaDetails;
}

export async function importMedia(
	data: ImportMedia.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<ImportMedia.Response> {
	const body = mediaLocationInputSchema.parse(data);
	const response = await api.importMedia(createConfig(auth), { body }, requestOptions);
	/** The API responds with 204 when it cannot connect to the url. */
	const media = response.data as ImportMedia.Response | null;

	if (media == null) {
		throw new Error("Could not import media from url.");
	}

	return media;
}

export namespace GetMediaDetails {
	export interface PathParams {
		mediaId: string;
	}
	export type Params = PathParams;
	export type Response = MediaDetails;
}

export async function getMediaDetails(
	params: GetMediaDetails.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetMediaDetails.Response> {
	const response = await api.getMediaInfo(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace DownloadMedia {
	export interface PathParams {
		mediaId: string;
	}
	export type Params = PathParams;
	/** Note that the server sets the `content-disposition: attachment` header. */
	export type Response = Blob;
}

export async function downloadMedia(
	params: DownloadMedia.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DownloadMedia.Response> {
	const response = await api.getMediaFile(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace DownloadMediaThumbnail {
	export interface PathParams {
		mediaId: string;
	}
	export type Params = PathParams;
	/** Note that the server sets the `content-disposition: attachment` header. */
	export type Response = Blob;
}

export async function downloadMediaThumbnail(
	params: DownloadMediaThumbnail.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DownloadMediaThumbnail.Response> {
	const response = await api.getMediaThumbnail(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetMediaUrl {
	export interface PathParams {
		mediaId: string;
	}
	export type Params = PathParams;
	export type Response = URL;
}

export function getMediaUrl(params: GetMediaUrl.Params): GetMediaUrl.Response {
	return createUrl({ pathname: `/api/media/download/${params.mediaId}` });
}

export namespace GetMediaThumbnailUrl {
	export interface PathParams {
		mediaId: string;
	}
	export type Params = PathParams;
	export type Response = URL;
}

export function getMediaThumbnailUrl(
	params: GetMediaThumbnailUrl.Params,
): GetMediaThumbnailUrl.Response {
	return createUrl({ pathname: `/api/media/thumbnail/${params.mediaId}` });
}

export namespace GetMediaSources {
	export type Response = Array<MediaSource>;
}

export async function getMediaSources(
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetMediaSources.Response> {
	const response = await api.getMediaSources(createConfig(auth), undefined, requestOptions);

	return response.data;
}

export namespace GetMediaSource {
	export interface PathParams {
		code: string;
	}
	export type Params = PathParams;
	export type Response = MediaSource;
}

export async function getMediaSource(
	params: GetMediaSource.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetMediaSource.Response> {
	const response = await api.getMediaSource(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace CreateMediaSource {
	export type Body = MediaSourceInput & { code: string };
	export type Response = MediaSource;
}

export async function createMediaSource(
	data: CreateMediaSource.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreateMediaSource.Response> {
	const body = mediaSourceInputSchema.and(z.object({ code: z.string() })).parse(data);
	const response = await api.createMediaSource(createConfig(auth), { body }, requestOptions);

	return response.data;
}

export namespace UpdateMediaSource {
	export interface PathParams {
		code: string;
	}
	export type Params = PathParams;
	export type Body = MediaSourceInput;
	export type Response = MediaSource;
}

export async function updateMediaSource(
	params: UpdateMediaSource.Params,
	data: UpdateMediaSource.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdateMediaSource.Response> {
	const body = mediaSourceInputSchema.parse(data);
	const response = await api.updateMediaSource(
		createConfig(auth),
		{ ...params, body: { ...body, code: params.code } },
		requestOptions,
	);

	return response.data;
}

export namespace DeleteMediaSource {
	export interface PathParams {
		code: string;
	}
	export type Params = PathParams;
	export type Response = void;
}

export async function deleteMediaSource(
	params: DeleteMediaSource.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<DeleteMediaSource.Response> {
	await api.deleteMediaSource(createConfig(auth), params, requestOptions);
}
