import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

interface FootnoteReferenceProps {
	number: number;
}

export function FootnoteReference(props: Readonly<FootnoteReferenceProps>): ReactNode {
	const { number } = props;

	return (
		<sup>
			<a aria-describedby="footnote-label" href={`#fn-${number}`} id={`fnref-${number}`}>
				{number}
			</a>
		</sup>
	);
}

interface FootnotesProps {
	footnotes: Array<{ content: ReactNode; number: number }>;
}

export function Footnotes(props: Readonly<FootnotesProps>): ReactNode {
	const { footnotes } = props;

	const t = useTranslations();

	if (footnotes.length === 0) {
		return null;
	}

	return (
		<section className="footnotes">
			<h2 className="sr-only" id="footnote-label">
				{t("common.footnotes")}
			</h2>
			<ol>
				{footnotes.map((footnote) => {
					const { content, number } = footnote;

					return (
						<li key={number} id={`fn-${number}`}>
							{content}{" "}
							<a aria-label={t("common.back-to-reference", { number })} href={`#fnref-${number}`}>
								↩
							</a>
						</li>
					);
				})}
			</ol>
		</section>
	);
}
