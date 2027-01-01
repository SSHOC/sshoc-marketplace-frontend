import { type Cms, type Reader, mediaCollectionName } from "@acdh-oeaw/cms";
import {
	collectReferences,
	type Fields,
	isTextNode,
	type NumberedBlock,
	numberBlocks,
	type RichTextDocument,
	type RichTextNode,
} from "@acdh-oeaw/cms/schema";
import GitHubSlugger from "github-slugger";

import { footnoteBlocks } from "@/config/cms.config";
import type { config } from "@/config/cms.config";

export interface ContentImage {
	alt: string;
	height?: number;
	src: string;
	width?: number;
}

export interface Heading {
	children?: Array<Heading>;
	depth: number;
	id: string;
	value: string;
}

/** Serialisable, so it can be passed to client components. */
export interface PreparedContent {
	footnotes: Array<NumberedBlock<typeof footnoteBlocks>>;
	images: Record<string, ContentImage>;
	tableOfContents: Array<Heading>;
	value: RichTextDocument;
}

/**
 * Collects everything needed to render rich text: resolves links to entries, looks up images in the
 * media library, numbers footnotes, and adds ids to headings.
 */
export async function prepareContent(
	cms: Pick<Cms<typeof config>, "getMediaUrl">,
	reader: Reader<typeof config>,
	fields: Fields,
	document: RichTextDocument,
): Promise<PreparedContent> {
	const ids = collectReferences(fields, { content: document })
		.filter((reference) => reference.collection === mediaCollectionName)
		.map((reference) => reference.id);
	const [media, resolved] = await Promise.all([
		reader.entries("media", [...new Set(ids)]),
		reader.resolveLinks(document),
	]);
	const images = Object.fromEntries(
		media.map(({ id, data }) => {
			const { alt, height, width } = data;

			return [id, { alt, height, src: cms.getMediaUrl(id, data), width }];
		}),
	);
	const { value: numbered, blocks: footnotes } = numberBlocks(resolved, footnoteBlocks);
	const { headings, value } = addHeadingIds(numbered);

	return { footnotes, images, tableOfContents: createTree(headings), value };
}

export function getText(nodes: ReadonlyArray<RichTextNode>): string {
	return nodes
		.map((node) => {
			return isTextNode(node) ? node.text : getText(node.content ?? []);
		})
		.join("");
}

/** Includes headings in nested rich text, e.g. in a grid. */
function addHeadingIds(document: RichTextDocument) {
	const slugger = new GitHubSlugger();
	const headings: Array<Heading> = [];

	function visit(value: unknown): unknown {
		if (Array.isArray(value)) {
			return value.map(visit);
		}

		if (typeof value !== "object" || value == null) {
			return value;
		}

		if ("type" in value && value.type === "heading") {
			const node = value as unknown as {
				attrs: { level: number };
				content?: Array<RichTextNode>;
			};
			const text = getText(node.content ?? []);
			const id = slugger.slug(text);
			headings.push({ depth: node.attrs.level, id, value: text });

			return { ...node, attrs: { ...node.attrs, id } };
		}

		return Object.fromEntries(
			Object.entries(value).map(([key, item]) => {
				return [key, visit(item)];
			}),
		);
	}

	return { headings, value: visit(document) as RichTextDocument };
}

function createTree(headings: ReadonlyArray<Heading>): Array<Heading> {
	const root: Array<Heading> = [];
	const parents: Array<Heading> = [];

	for (const heading of headings) {
		while (parents.length > 0 && parents.at(-1)!.depth >= heading.depth) {
			parents.pop();
		}

		const parent = parents.at(-1);
		const item = { ...heading };

		if (parent == null) {
			root.push(item);
		} else {
			parent.children ??= [];
			parent.children.push(item);
		}

		parents.push(item);
	}

	return root;
}
