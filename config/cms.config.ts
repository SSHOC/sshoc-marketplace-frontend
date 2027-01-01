import {
	block,
	collection,
	createMediaCollection,
	defineConfig,
	fields,
	optional,
	singleton,
} from "@acdh-oeaw/cms/schema";
import * as v from "valibot";

import {
	figureAlignments,
	gridAlignments,
	gridLayouts,
	socialMediaKinds,
	videoProviders,
} from "@/lib/content/options";

/**
 * This module is also loaded in the browser, by the editor. Don't import server-only code.
 *
 * After changing the schema, check existing content with `pnpm run content:check`.
 */

const required = [v.minLength<string, 1>(1)];

/** The level 1 heading is the title of the page. */
const headingLevels = [2, 3, 4, 5] as const;

const marks = ["bold", "italic", "strike", "code", "link"] as const;

const nodes = [
	"heading",
	"bulletList",
	"orderedList",
	"blockquote",
	"codeBlock",
	"horizontalRule",
	"table",
] as const;

const linkCollections = ["about-pages", "contribute-pages", "media"];

/** Short formatted text, without headings or lists. */
function createCaptionField() {
	return optional(fields.richText({ label: "Caption", marks, linkCollections }));
}

const image = block({
	label: "Image",
	fields: {
		image: fields.image({ label: "Image" }),
	},
});

const figure = block({
	label: "Figure",
	fields: {
		image: fields.image({ label: "Image" }),
		alignment: fields.select({
			label: "Alignment",
			options: figureAlignments,
			defaultValue: "stretch",
		}),
		caption: createCaptionField(),
	},
});

const avatar = block({
	label: "Avatar",
	fields: {
		image: fields.image({ label: "Image", description: "Is shown as a circle." }),
		caption: createCaptionField(),
	},
});

const video = block({
	label: "Video",
	fields: {
		provider: fields.select({
			label: "Provider",
			options: videoProviders,
			defaultValue: "youtube",
		}),
		id: fields.text({ label: "ID", validation: required }),
		startTime: optional(fields.number({ label: "Start time", integer: true })),
		caption: createCaptionField(),
	},
});

const embed = block({
	label: "Embed",
	fields: {
		src: fields.url({ label: "URL", description: "Content from another website." }),
		caption: createCaptionField(),
	},
});

/** Blocks which can be used in rich text nested in other blocks. */
const nestedBlocks = { avatar, embed, figure, image, video };

const disclosure = block({
	label: "Disclosure",
	fields: {
		title: fields.text({ label: "Title", validation: required }),
		content: fields.richText({
			label: "Content",
			marks,
			nodes,
			headingLevels,
			blocks: nestedBlocks,
			linkCollections,
		}),
	},
});

const grid = block({
	label: "Grid",
	fields: {
		layout: fields.select({
			label: "Layout",
			options: gridLayouts,
			defaultValue: "two-columns",
		}),
		alignment: fields.select({
			label: "Vertical alignment",
			options: gridAlignments,
			defaultValue: "stretch",
		}),
		items: fields.array(
			fields.object({
				label: "Grid item",
				fields: {
					alignment: fields.select({
						label: "Vertical alignment",
						options: gridAlignments,
						defaultValue: "stretch",
					}),
					content: fields.richText({
						label: "Content",
						marks,
						nodes,
						headingLevels,
						blocks: nestedBlocks,
						linkCollections,
					}),
				},
			}),
			{ label: "Grid items", validation: [v.minLength(1)] },
		),
	},
});

const apiParamFields = {
	label: fields.text({ label: "Label", validation: required }),
	id: fields.text({ label: "Parameter", validation: required }),
	placeholder: optional(fields.text({ label: "Placeholder" })),
};

const apiEndpoint = block({
	label: "API Endpoint",
	fields: {
		title: fields.text({ label: "Title", validation: required }),
		pathname: fields.text({
			label: "API endpoint pathname",
			description: "E.g. /api/item-search",
			validation: [v.startsWith("/")],
		}),
		params: fields.blocks({
			label: "Query parameters",
			blocks: {
				select: block({
					label: "Query parameter (select)",
					fields: {
						...apiParamFields,
						options: fields.array(
							fields.object({
								label: "Option",
								fields: {
									id: fields.text({ label: "Identifier", validation: required }),
									label: fields.text({ label: "Label", validation: required }),
								},
							}),
							{ label: "Options", validation: [v.minLength(1)] },
						),
					},
				}),
				text: block({
					label: "Query parameter (text)",
					fields: apiParamFields,
				}),
			},
		}),
	},
});

/** Tables in rich text cannot have merged cells, or groups of rows. */
const metadataTable = block({
	label: "Metadata table",
	fields: {
		columns: fields.array(fields.text({ label: "Column", validation: required }), {
			label: "Columns",
			validation: [v.minLength(1)],
		}),
		groups: fields.array(
			fields.object({
				label: "Group",
				fields: {
					label: fields.text({ label: "Label", validation: required }),
					rows: fields.array(
						fields.object({
							label: "Row",
							fields: {
								label: fields.text({ label: "Label", validation: required }),
								cells: fields.array(
									fields.object({
										label: "Cell",
										fields: {
											text: fields.text({ label: "Text" }),
											span: optional(
												fields.number({
													label: "Number of columns",
													integer: true,
													validation: [v.minValue(1)],
												}),
											),
										},
									}),
									{ label: "Cells" },
								),
							},
						}),
						{ label: "Rows" },
					),
				},
			}),
			{ label: "Groups" },
		),
	},
});

const footnote = block({
	label: "Footnote",
	fields: {
		content: fields.richText({ label: "Text", marks, linkCollections }),
	},
});

const blocks = { ...nestedBlocks, apiEndpoint, disclosure, grid, metadataTable };

export const footnoteBlocks = { footnote };

/** The values of all blocks which can be used in rich text, by name. */
export type RichTextBlocks = {
	[Name in keyof (typeof blocks & typeof footnoteBlocks)]: v.InferOutput<
		(typeof blocks & typeof footnoteBlocks)[Name]["schema"]
	>;
};

function createPageFields() {
	return {
		title: fields.text({ label: "Title", validation: required }),
		toc: fields.boolean({ label: "Table of contents" }),
		content: fields.richText({
			label: "Content",
			marks,
			nodes,
			headingLevels,
			blocks,
			inlineBlocks: footnoteBlocks,
			linkCollections,
		}),
	};
}

function createSimplePageFields() {
	return {
		title: fields.text({ label: "Title", validation: required }),
		content: fields.richText({
			label: "Content",
			marks,
			nodes,
			headingLevels,
			linkCollections,
		}),
	};
}

function createNavigationField(label: string, collection: string) {
	return fields.object({
		label,
		fields: {
			items: fields.array(
				fields.object({
					label: "Page",
					fields: {
						id: fields.reference({ label: "Page", collection }),
						label: fields.text({ label: "Label", validation: required }),
					},
				}),
				{ label: "Pages", validation: [v.minLength(1)] },
			),
		},
	});
}

export const config = defineConfig({
	/**
	 * Every upload creates two commits, which should not start a deployment. Uploaded files are deployed
	 * together with the next published change.
	 */
	commitMessage({ action, label }) {
		const message = `content: ${action} ${label}`;

		return action === "upload" ? `${message} [skip ci]` : message;
	},
	collections: {
		"about-pages": collection({
			label: "About pages",
			path: "content/about",
			slug: { from: "title" },
			contentField: "content",
			fields: createPageFields(),
			preview: (entry) => `/about/${entry.id}`,
		}),
		"contribute-pages": collection({
			label: "Contribute pages",
			path: "content/contribute",
			slug: { from: "title" },
			contentField: "content",
			fields: createPageFields(),
			preview: (entry) => `/contribute/${entry.id}`,
		}),
		media: createMediaCollection(),
	},
	singletons: {
		"contact-page": singleton({
			label: "Contact page",
			path: "content/contact",
			contentField: "content",
			fields: createSimplePageFields(),
			preview: () => "/contact",
		}),
		"privacy-policy-page": singleton({
			label: "Privacy policy page",
			path: "content/privacy-policy",
			contentField: "content",
			fields: createSimplePageFields(),
			preview: () => "/privacy-policy",
		}),
		"terms-of-use-page": singleton({
			label: "Terms of use page",
			path: "content/terms-of-use",
			contentField: "content",
			fields: createSimplePageFields(),
			preview: () => "/terms-of-use",
		}),
		metadata: singleton({
			label: "Site metadata",
			path: "content/metadata",
			fields: {
				title: fields.text({ label: "Title", validation: required }),
				description: fields.text({ label: "Description", validation: required }),
				manifest: fields.object({
					label: "Webmanifest",
					fields: {
						name: fields.text({ label: "Name", validation: required }),
						"short-name": fields.text({ label: "Short name", validation: required }),
						description: fields.text({ label: "Description", validation: required }),
					},
				}),
				social: fields.array(
					fields.object({
						label: "Social medium",
						fields: {
							kind: fields.select({
								label: "Kind",
								options: socialMediaKinds,
								defaultValue: "website",
							}),
							href: fields.url({ label: "URL" }),
						},
					}),
					{ label: "Social media", validation: [v.minLength(1)] },
				),
			},
		}),
		navigation: singleton({
			label: "Navigation",
			path: "content/navigation",
			fields: {
				"about-pages": createNavigationField("About pages", "about-pages"),
				"contribute-pages": createNavigationField("Contribute pages", "contribute-pages"),
			},
		}),
	},
});
