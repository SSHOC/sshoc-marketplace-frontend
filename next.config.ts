import { withCms } from "@acdh-oeaw/cms/next/config";
import { log } from "@acdh-oeaw/lib";
import createBundleAnalyzer from "@next/bundle-analyzer";
import type { NextConfig as Config } from "next";

import { env } from "@/config/env.config";
import { defaultLocale, locales } from "@/config/i18n.config";
import type { ItemCategory } from "@/data/sshoc/api/item";

type NextConfig = Config;

type Headers = Awaited<ReturnType<NonNullable<Config["headers"]>>>;

/**
 * Not imported from `@/data/sshoc/api/item`, which cannot be loaded on its own (circular
 * imports via `@/config/sshoc.config`).
 */
const itemCategories = [
	"dataset",
	"publication",
	"tool-or-service",
	"training-material",
	"workflow",
] satisfies Array<ItemCategory>;

/**
 * The search page doubles as the listing of all items in one category, which the main
 * navigation and item breadcrumbs link to. Only those listings should be indexed: their
 * canonical url keeps the category and page, and drops the sort order. Any other search
 * (free text, facets, no or an unknown category) is not indexed.
 *
 * The page is statically generated, so its html is the same for every query string: these
 * signals are sent as response headers. Query matching uses the last value of a repeated
 * parameter, and treats an empty value as missing.
 */
function createSearchPageHeaders(): Headers {
	const source = "/search";
	const category = `(?<category>${itemCategories.join("|")})`;
	const page = "(?<page>[2-9]|[1-9]\\d+)";
	const filters = ["q", "f.activity", "f.keyword", "f.language", "f.source"].map((key) => {
		return { type: "query" as const, key };
	});
	const noindex = [{ key: "X-Robots-Tag", value: "noindex" }];

	function canonical(url: string) {
		return [{ key: "Link", value: `<${env.NEXT_PUBLIC_APP_BASE_URL}${url}>; rel="canonical"` }];
	}

	return [
		...filters.map((filter) => {
			return { source, has: [filter], headers: noindex };
		}),
		{
			source,
			missing: [{ type: "query", key: "categories", value: category }],
			headers: noindex,
		},
		{
			source,
			has: [{ type: "query", key: "categories", value: category }],
			missing: [...filters, { type: "query", key: "page", value: page }],
			headers: canonical("/search?categories=:category"),
		},
		{
			source,
			has: [
				{ type: "query", key: "categories", value: category },
				{ type: "query", key: "page", value: page },
			],
			missing: filters,
			headers: canonical("/search?categories=:category&page=:page"),
		},
	];
}

const config: NextConfig = {
	allowedDevOrigins: ["127.0.0.1"],
	experimental: {
		agentUpgrade: false,
	},
	async headers() {
		const headers: Headers = [
			...createSearchPageHeaders(),
			{
				source: "/:path*",
				headers: [
					{
						key: "X-DNS-Prefetch-Control",
						value: "on",
					},
				],
			},
		];

		if (env.NEXT_PUBLIC_BOTS !== "enabled") {
			headers.push({
				source: "/:path*",
				headers: [
					{
						key: "X-Robots-Tag",
						value: "noindex, nofollow",
					},
				],
			});

			log.warn("Indexing by search engines is disallowed.");
		}

		return headers;
	},
	i18n: {
		locales,
		defaultLocale,
	},
	images: {
		// remotePatterns: [new URL(env.NEXT_PUBLIC_API_BASE_URL)],
		unoptimized: true,
	},
	output: "standalone",
	partialPrefetching: true,
	poweredByHeader: false,
	/**
	 * React Spectrum currently has issues with `StrictMode`.
	 *
	 * @see e.g. https://github.com/adobe/react-spectrum/issues/977
	 */
	reactStrictMode: false,
	redirects() {
		const redirects: Awaited<ReturnType<NonNullable<Config["redirects"]>>> = [
			{
				source: "/keystatic/:path*",
				destination: "/admin",
				permanent: false,
			},
			{
				source: "/about/data",
				destination: "/about/data-population",
				permanent: true,
			},
		];

		return Promise.resolve(redirects);
	},
	async rewrites() {
		return [
			{
				source: "/about",
				destination: "/about/service",
			},
			{
				source: "/browse",
				destination: "/browse/activity",
			},
		];
	},
	typescript: {
		// TypeScript 7 uses a native compiler, not the JS API used by Next.js.
		// build:app runs types:check after Next generates its ambient declarations.
		ignoreBuildErrors: true,
	},
};

// The bundle analyzer uses Webpack; regular development and builds use Turbopack.
export default withCms(
	env.BUNDLE_ANALYZER === "enabled" ? createBundleAnalyzer({ enabled: true })(config) : config,
);
