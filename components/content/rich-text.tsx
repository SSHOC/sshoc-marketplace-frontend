import {
	getLinkHref,
	getTableRows,
	isTextNode,
	type RichTextDocument,
	type RichTextMark,
	type RichTextNode,
	type RichTextTableCell,
} from "@acdh-oeaw/cms/schema";
import { createContext, Fragment, type ReactNode, useContext } from "react";

import { Link } from "@/components/common/Link";
import { ApiEndpoint, ApiParamSelect, ApiParamTextField } from "@/components/content/api-endpoint";
import { Avatar } from "@/components/content/avatar";
import { Disclosure } from "@/components/content/disclosure";
import { Embed } from "@/components/content/embed";
import { Figure } from "@/components/content/figure";
import { FootnoteReference, Footnotes } from "@/components/content/footnotes";
import { Grid, GridItem } from "@/components/content/grid";
import { MetadataTable } from "@/components/content/metadata-table";
import { Video } from "@/components/content/video";
import type { RichTextBlocks } from "@/config/cms.config";
import { type ContentImage, getText, type PreparedContent } from "@/lib/cms/prepare-content";

const ImagesContext = createContext<Record<string, ContentImage>>({});

interface ContentProps {
	content: PreparedContent;
}

export function Content(props: Readonly<ContentProps>): ReactNode {
	const { content } = props;

	return (
		<ImagesContext.Provider value={content.images}>
			<RichText value={content.value} />
			<Footnotes
				footnotes={content.footnotes.map((footnote) => {
					return { ...footnote, content: <RichText value={footnote.content} /> };
				})}
			/>
		</ImagesContext.Provider>
	);
}

interface RichTextProps {
	value: ReadonlyArray<RichTextNode> | RichTextDocument;
}

/**
 * Used instead of the `RichText` component of the cms, which cannot render ids on headings, or use
 * custom components for links.
 */
export function RichText(props: Readonly<RichTextProps>): ReactNode {
	const { value } = props;

	const nodes = "type" in value ? value.content : value;

	return nodes.map((node, index) => {
		return <Fragment key={index}>{renderNode(node)}</Fragment>;
	});
}

function renderNode(node: RichTextNode): ReactNode {
	if (isTextNode(node)) {
		return renderText(node.text, node.marks ?? []);
	}

	const content = node.content ?? [];
	const children = <RichText value={content} />;

	switch (node.type) {
		case "paragraph": {
			return content.length > 0 ? <p>{children}</p> : null;
		}

		case "heading": {
			const { id, level } = node.attrs as { id?: string; level: 2 | 3 | 4 | 5 };
			const Heading = `h${level}` as const;

			return <Heading id={id}>{children}</Heading>;
		}

		case "bulletList": {
			return <ul>{children}</ul>;
		}

		case "orderedList": {
			return <ol start={node.attrs?.start as number | undefined}>{children}</ol>;
		}

		case "listItem": {
			return <li>{renderListItem(content)}</li>;
		}

		case "blockquote": {
			return <blockquote>{children}</blockquote>;
		}

		case "codeBlock": {
			const language = node.attrs?.language as string | null | undefined;

			return (
				<pre>
					<code className={language != null ? `language-${language}` : undefined}>
						{getText(content)}
					</code>
				</pre>
			);
		}

		case "horizontalRule": {
			return <hr />;
		}

		case "hardBreak": {
			return <br />;
		}

		case "table": {
			const { body, head } = getTableRows(node);

			return (
				<table>
					{head.length > 0 ? <thead>{head.map((cells, index) => renderRow(cells, index))}</thead> : null}
					{body.length > 0 ? <tbody>{body.map((cells, index) => renderRow(cells, index))}</tbody> : null}
				</table>
			);
		}

		default: {
			return <Block {...({ type: node.type, attrs: node.attrs } as BlockProps)} />;
		}
	}
}

/** List items always consist of paragraphs, which are only useful when there are several. */
function renderListItem(content: ReadonlyArray<RichTextNode>): ReactNode {
	const [first, ...rest] = content;

	if (
		first != null &&
		!isTextNode(first) &&
		first.type === "paragraph" &&
		rest.every((node) => node.type !== "paragraph")
	) {
		return (
			<Fragment>
				<RichText value={first.content ?? []} />
				<RichText value={rest} />
			</Fragment>
		);
	}

	return <RichText value={content} />;
}

function renderRow(cells: ReadonlyArray<RichTextTableCell>, index: number): ReactNode {
	return (
		<tr key={index}>
			{cells.map((cell, index) => {
				const Cell = cell.isHeader ? "th" : "td";

				return (
					<Cell key={index}>
						<RichText value={cell.content} />
					</Cell>
				);
			})}
		</tr>
	);
}

const elements = { bold: "strong", code: "code", italic: "em", strike: "del" } as const;

/** The first mark is the outermost element. */
function renderText(text: string, marks: ReadonlyArray<RichTextMark>): ReactNode {
	return marks.reduceRight<ReactNode>((children, mark) => {
		if (mark.type === "link") {
			return <Link href={getLinkHref(mark)}>{children}</Link>;
		}

		const Element = elements[mark.type as keyof typeof elements];

		return <Element>{children}</Element>;
	}, text);
}

type BlockProps = {
	[Type in keyof RichTextBlocks]: { type: Type; attrs: RichTextBlocks[Type] };
}[keyof RichTextBlocks];

function Block(props: Readonly<BlockProps>): ReactNode {
	const images = useContext(ImagesContext);

	switch (props.type) {
		case "apiEndpoint": {
			const { params, pathname, title } = props.attrs;

			return (
				<ApiEndpoint pathname={pathname} title={title}>
					{params.map((param) => {
						const { id, type } = param;

						return type === "select" ? (
							<ApiParamSelect key={id} {...param.data} />
						) : (
							<ApiParamTextField key={id} {...param.data} />
						);
					})}
				</ApiEndpoint>
			);
		}

		case "avatar": {
			const { caption, image: id } = props.attrs;
			const image = images[id];

			return image != null ? (
				<Avatar alt={image.alt} src={image.src}>
					{renderCaption(caption)}
				</Avatar>
			) : null;
		}

		case "disclosure": {
			const { content, title } = props.attrs;

			return (
				<Disclosure title={title}>
					<RichText value={content} />
				</Disclosure>
			);
		}

		case "embed": {
			const { caption, src } = props.attrs;

			return (
				<Embed src={src} title={getText(caption?.content ?? [])}>
					{renderCaption(caption)}
				</Embed>
			);
		}

		case "figure": {
			const { alignment, caption, image: id } = props.attrs;
			const image = images[id];

			return image != null ? (
				<Figure alignment={alignment} {...image}>
					{renderCaption(caption)}
				</Figure>
			) : null;
		}

		case "footnote": {
			/** Added by `numberBlocks()`. */
			const { number } = props.attrs as typeof props.attrs & { number: number };

			return <FootnoteReference number={number} />;
		}

		case "grid": {
			const { alignment, items, layout } = props.attrs;

			return (
				<Grid alignment={alignment} layout={layout}>
					{items.map((item, index) => {
						return (
							<GridItem key={index} alignment={item.alignment}>
								<RichText value={item.content} />
							</GridItem>
						);
					})}
				</Grid>
			);
		}

		case "image": {
			const image = images[props.attrs.image];

			return image != null ? (
				<p>
					{/* eslint-disable-next-line @next/next/no-img-element */}
					<img alt={image.alt} height={image.height} src={image.src} width={image.width} />
				</p>
			) : null;
		}

		case "metadataTable": {
			return <MetadataTable {...props.attrs} />;
		}

		case "video": {
			const { caption, id, provider, startTime } = props.attrs;

			return (
				<Video
					id={id}
					provider={provider}
					startTime={startTime}
					title={getText(caption?.content ?? [])}
				>
					{renderCaption(caption)}
				</Video>
			);
		}
	}
}

function renderCaption(caption: RichTextDocument | undefined): ReactNode {
	return caption != null && getText(caption.content) !== "" ? <RichText value={caption} /> : null;
}
