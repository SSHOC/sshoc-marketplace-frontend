import type { Metadata } from "next";

import metadata from "@/content/metadata/index.json";
import { createSiteUrl } from "@/lib/utils/create-site-url";

interface PageMetadataParams {
	/**
	 * Set to `false` when the canonical url depends on the query string of a statically generated
	 * page, and is sent as a response header instead.
	 */
	canonical?: boolean;
	/** Defaults to the description of the site. */
	description?: string;
	noindex?: boolean;
	pathname: string;
	title: string;
}

/** Same as the `PageMetadata` component, which only works in the pages router. */
export function createPageMetadata(params: PageMetadataParams): Metadata {
	const { canonical = true, noindex = false, pathname } = params;

	const description = params.description || metadata.description;
	const title = [params.title, metadata.title].join(" | ");
	const url = noindex || !canonical ? undefined : String(createSiteUrl({ pathname }));

	return {
		title,
		description,
		openGraph: { ...openGraph, title, description, url },
		...(noindex ? { robots: { index: false } } : {}),
		...(url != null ? { alternates: { canonical: url } } : {}),
	};
}

/** Next.js does not merge nested fields with those of the layout. */
export const openGraph = {
	title: metadata.title,
	description: metadata.description,
	siteName: metadata.title,
	locale: "en",
	type: "website",
	images: [{ url: String(createSiteUrl({ pathname: "/opengraph-image.png" })), type: "image/png" }],
} satisfies Metadata["openGraph"];
