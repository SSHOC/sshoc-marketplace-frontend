import { type RichTextDocument, type Fields } from "@acdh-oeaw/cms/schema";
import { cacheLife } from "next/cache";

import { config } from "@/config/cms.config";
import { getLastUpdatedTimestamp } from "@/data/git/get-last-updated-timestamp";
import { getContent } from "@/lib/cms/content";
import { type PreparedContent, prepareContent } from "@/lib/cms/prepare-content";
import { cms } from "@/lib/cms/server";
import type { IsoDateString } from "@/lib/core/types";

type PageCollection = "about-pages" | "contribute-pages";
type PageSingleton = "contact-page" | "privacy-policy-page" | "terms-of-use-page";

/** Serialisable, so it can be passed to client components. */
export interface PageData {
	content: PreparedContent;
	/** Not available when the request to GitHub failed. */
	lastUpdatedTimestamp: IsoDateString | null;
	title: string;
	/** Whether to show the table of contents. */
	toc: boolean;
}

type PageContent = Omit<PageData, "lastUpdatedTimestamp">;

export async function getCollectionPage(
	collection: PageCollection,
	id: string,
): Promise<PageData | null> {
	const page = await getCollectionPageContent(collection, id);

	return addLastUpdatedTimestamp(page, `${config.collections[collection].path}/${id}`);
}

export async function getSingletonPage(singleton: PageSingleton): Promise<PageData | null> {
	const page = await getSingletonPageContent(singleton);

	return addLastUpdatedTimestamp(page, config.singletons[singleton].path);
}

/**
 * Must not be called in the cached functions below: the timestamp would be kept as long as the
 * content, instead of using its own, shorter cache lifetime.
 */
async function addLastUpdatedTimestamp(
	page: PageContent | null,
	path: string,
): Promise<PageData | null> {
	if (page == null) {
		return null;
	}

	return { ...page, lastUpdatedTimestamp: await getLastUpdatedTimestamp(`${path}/index.json`) };
}

async function getCollectionPageContent(
	collection: PageCollection,
	id: string,
): Promise<PageContent | null> {
	"use cache";

	cacheLife("max");

	const reader = await getContent();
	const entry = await reader.entry(collection, id);

	if (entry == null) {
		return null;
	}

	return createPageContent(reader, config.collections[collection].fields, entry.data);
}

async function getSingletonPageContent(singleton: PageSingleton): Promise<PageContent | null> {
	"use cache";

	cacheLife("max");

	const reader = await getContent();
	const data = await reader.singleton(singleton);

	if (data == null) {
		return null;
	}

	return createPageContent(reader, config.singletons[singleton].fields, { ...data, toc: false });
}

async function createPageContent(
	reader: Awaited<ReturnType<typeof getContent>>,
	fields: Fields,
	data: { content: RichTextDocument; title: string; toc: boolean },
): Promise<PageContent> {
	return {
		content: await prepareContent(cms, reader, fields, data.content),
		title: data.title,
		toc: data.toc,
	};
}

/** At build time. */
export async function getPageParams(collection: PageCollection): Promise<Array<{ id: string }>> {
	const entries = await cms.createReader().list(collection);

	return entries.map(({ id }) => {
		return { id };
	});
}
