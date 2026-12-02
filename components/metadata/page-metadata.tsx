import Head from "next/head";
import { useRouter } from "next/router";
import { Fragment, type ReactNode } from "react";

import metadata from "@/content/metadata/index.json";
import { createSiteUrl } from "@/lib/utils/create-site-url";

interface PageMetadataProps {
	title: string;
	description?: string;
	noindex?: boolean;
	/**
	 * Set to `false` when the canonical url depends on the query string of a statically generated
	 * page, and is sent as a response header instead.
	 */
	canonical?: boolean;
}

export function PageMetadata(props: Readonly<PageMetadataProps>): ReactNode {
	const { title, description, noindex, canonical = true } = props;

	const router = useRouter();

	const pageTitle = [title, metadata.title].join(" | ");

	/** Drop query string and hash: pages where they select content opt out with `canonical={false}`. */
	const pathname = router.asPath.split(/[?#]/)[0];
	const canonicalUrl = String(createSiteUrl({ pathname }));

	return (
		<Head>
			<title>{pageTitle}</title>
			<meta key="og:title" property="og:title" content={pageTitle} />

			{description ? (
				<Fragment>
					<meta key="description" name="description" content={description} />
					<meta key="og:description" property="og:description" content={description} />
				</Fragment>
			) : null}

			{noindex ? (
				<meta name="robots" content="noindex" />
			) : canonical ? (
				<Fragment>
					<link key="canonical" rel="canonical" href={canonicalUrl} />
					<meta key="og:url" property="og:url" content={canonicalUrl} />
				</Fragment>
			) : null}
		</Head>
	);
}
