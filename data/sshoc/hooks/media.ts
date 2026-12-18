import type { UseMutationOptions } from "@tanstack/react-query";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { AuthData } from "@/data/sshoc/api/common";
import type {
	CreateMediaSource,
	DeleteMediaSource,
	DownloadMedia,
	DownloadMediaThumbnail,
	GetMediaDetails,
	GetMediaSource,
	GetMediaSources,
	ImportMedia,
	UpdateMediaSource,
	UploadMedia,
	UploadMediaChunk,
	UploadMediaChunksComplete,
} from "@/data/sshoc/api/media";
import {
	createMediaSource,
	deleteMediaSource,
	downloadMedia,
	downloadMediaThumbnail,
	getMediaDetails,
	getMediaSource,
	getMediaSources,
	importMedia,
	updateMediaSource,
	uploadMedia,
	uploadMediaChunk,
	uploadMediaChunksComplete,
} from "@/data/sshoc/api/media";
import { useSession } from "@/data/sshoc/lib/useSession";
import type { QueryHookOptions } from "@/lib/core/query/types";

/** scope */
const media = "media";
const source = "media-source";
/** kind */
const list = "list";
const detail = "detail";
const download = "download";
const thumbnail = "thumbnail";

export const keys = {
	all(auth?: AuthData) {
		return [media, auth ?? {}] as const;
	},
	details(auth?: AuthData) {
		return [media, detail, auth ?? {}] as const;
	},
	detail(params: DownloadMedia.Params, auth?: AuthData) {
		return [media, detail, params, auth ?? {}] as const;
	},
	downloads(auth?: AuthData) {
		return [media, download, auth ?? {}] as const;
	},
	download(params: DownloadMedia.Params, auth?: AuthData) {
		return [media, download, params, auth ?? {}] as const;
	},
	thumbnails(auth?: AuthData) {
		return [media, thumbnail, auth ?? {}] as const;
	},
	thumbnail(params: DownloadMediaThumbnail.Params, auth?: AuthData) {
		return [media, thumbnail, params, auth ?? {}] as const;
	},
	source: {
		all(auth?: AuthData) {
			return [source, auth ?? {}] as const;
		},
		lists(auth?: AuthData) {
			return [source, list, auth ?? {}] as const;
		},
		list(auth?: AuthData) {
			return [source, list, auth ?? {}] as const;
		},
		details(auth?: AuthData) {
			return [source, detail, auth ?? {}] as const;
		},
		detail(params: GetMediaSource.Params, auth?: AuthData) {
			return [source, detail, params, auth ?? {}] as const;
		},
	},
};

export function useMediaDetails<TData = GetMediaDetails.Response>(
	params: GetMediaDetails.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetMediaDetails.Response,
		Error,
		TData,
		ReturnType<typeof keys.detail>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.detail(params, session),
		queryFn: ({ signal }) => {
			return getMediaDetails(params, session, { signal });
		},
		...options,
	});
}

/**
 * You probably want `getMediaUrl`.
 */
export function useMediaDownload<TData = DownloadMedia.Response>(
	params: DownloadMedia.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		DownloadMedia.Response,
		Error,
		TData,
		ReturnType<typeof keys.download>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.download(params, session),
		queryFn: ({ signal }) => {
			return downloadMedia(params, session, { signal });
		},
		...options,
	});
}

/**
 * You probably want `getMediaThumbnailUrl`.
 */
export function useMediaThumbnailDownload<TData = DownloadMediaThumbnail.Response>(
	params: DownloadMediaThumbnail.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		DownloadMediaThumbnail.Response,
		Error,
		TData,
		ReturnType<typeof keys.thumbnail>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.thumbnail(params, session),
		queryFn: ({ signal }) => {
			return downloadMediaThumbnail(params, session, { signal });
		},
		...options,
	});
}

export function useUploadMedia(
	auth?: AuthData,
	options?: UseMutationOptions<UploadMedia.Response, Error, { data: UploadMedia.Body }>,
) {
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: UploadMedia.Body }) => {
			return uploadMedia(data, session);
		},
		...options,
	});
}

export function useUploadMediaChunk(
	params: UploadMediaChunk.Params,
	auth?: AuthData,
	options?: UseMutationOptions<UploadMediaChunk.Response, Error, { data: UploadMediaChunk.Body }>,
) {
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: UploadMediaChunk.Body }) => {
			return uploadMediaChunk(params, data, session);
		},
		...options,
	});
}

export function useUploadMediaChunksComplete(
	params: UploadMediaChunksComplete.Params,
	auth?: AuthData,
	options?: UseMutationOptions<UploadMediaChunksComplete.Response, Error>,
) {
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return uploadMediaChunksComplete(params, session);
		},
		...options,
	});
}

export function useImportMedia(
	auth?: AuthData,
	options?: UseMutationOptions<ImportMedia.Response, Error, { data: ImportMedia.Body }>,
) {
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: ImportMedia.Body }) => {
			return importMedia(data, session);
		},
		...options,
	});
}

export function useMediaSources<TData = GetMediaSources.Response>(
	auth?: AuthData,
	options?: QueryHookOptions<
		GetMediaSources.Response,
		Error,
		TData,
		ReturnType<typeof keys.source.list>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.source.list(session),
		queryFn: ({ signal }) => {
			return getMediaSources(session, { signal });
		},
		...options,
	});
}

export function useMediaSource<TData = GetMediaSource.Response>(
	params: GetMediaSource.Params,
	auth?: AuthData,
	options?: QueryHookOptions<
		GetMediaSource.Response,
		Error,
		TData,
		ReturnType<typeof keys.source.detail>
	>,
) {
	const session = useSession(auth);
	return useQuery({
		queryKey: keys.source.detail(params, session),
		queryFn: ({ signal }) => {
			return getMediaSource(params, session, { signal });
		},
		...options,
	});
}

export function useCreateMediaSource(
	auth?: AuthData,
	options?: UseMutationOptions<CreateMediaSource.Response, Error, { data: CreateMediaSource.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: CreateMediaSource.Body }) => {
			return createMediaSource(data, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.source.lists() });
			options?.onSuccess?.(...args);
		},
	});
}

export function useUpdateMediaSource(
	params: UpdateMediaSource.Params,
	auth?: AuthData,
	options?: UseMutationOptions<UpdateMediaSource.Response, Error, { data: UpdateMediaSource.Body }>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: ({ data }: { data: UpdateMediaSource.Body }) => {
			return updateMediaSource(params, data, session);
		},
		...options,
		onSuccess(source, ...args) {
			queryClient.invalidateQueries({ queryKey: keys.source.lists() });
			queryClient.invalidateQueries({ queryKey: keys.source.detail({ code: source.code }) });
			options?.onSuccess?.(source, ...args);
		},
	});
}

export function useDeleteMediaSource(
	params: DeleteMediaSource.Params,
	auth?: AuthData,
	options?: UseMutationOptions<DeleteMediaSource.Response, Error>,
) {
	const queryClient = useQueryClient();
	const session = useSession(auth);
	return useMutation({
		mutationFn: () => {
			return deleteMediaSource(params, session);
		},
		...options,
		onSuccess(...args) {
			queryClient.invalidateQueries({ queryKey: keys.source.lists() });
			queryClient.invalidateQueries({ queryKey: keys.source.detail({ code: params.code }) });
			options?.onSuccess?.(...args);
		},
	});
}
