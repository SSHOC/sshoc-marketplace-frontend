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
	lastUpdatedTimestamp: IsoDateString;
	title: string;
	/** Whether to show the table of contents. */
	toc: boolean;
}

export async function getCollectionPage(
	collection: PageCollection,
	id: string,
): Promise<PageData | null> {
	"use cache";

	cacheLife("max");

	const reader = await getContent();
	const entry = await reader.entry(collection, id);

	if (entry == null) {
		return null;
	}

	const { fields, path } = config.collections[collection];

	return createPageData(reader, fields, `${path}/${id}`, entry.data);
}

export async function getSingletonPage(singleton: PageSingleton): Promise<PageData | null> {
	"use cache";

	cacheLife("max");

	const reader = await getContent();
	const data = await reader.singleton(singleton);

	if (data == null) {
		return null;
	}

	const { fields, path } = config.singletons[singleton];

	return createPageData(reader, fields, path, { ...data, toc: false });
}

async function createPageData(
	reader: Awaited<ReturnType<typeof getContent>>,
	fields: Fields,
	path: string,
	data: { content: RichTextDocument; title: string; toc: boolean },
): Promise<PageData> {
	const [content, lastUpdated] = await Promise.all([
		prepareContent(cms, reader, fields, data.content),
		getLastUpdatedTimestamp(`${path}/index.json`),
	]);

	return {
		content,
		lastUpdatedTimestamp: lastUpdated.toISOString(),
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
