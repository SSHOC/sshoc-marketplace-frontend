/** Needs to be imported before `src/styles/index.css` so we can overwrite custom properties. */
import "react-toastify/dist/ReactToastify.css";
import "@/styles/index.css";

import type { Metadata, Viewport } from "next";
import { draftMode } from "next/headers";
import type { ReactNode } from "react";

import { PreviewNotice } from "@/components/common/PreviewNotice";
import { defaultLocale } from "@/config/i18n.config";
import { googleSiteId } from "@/config/site.config";
import metadataContent from "@/content/metadata/index.json";
import { openGraph } from "@/lib/cms/create-page-metadata";
import { AnalyticsScript } from "@/lib/core/analytics/AnalyticsScript";
import { AppShell } from "@/lib/core/app/AppShell";
import { PreloadData } from "@/lib/core/app/PreloadData";
import { load } from "@/lib/core/i18n/load";
import * as fonts from "@/lib/fonts";

const twitter = metadataContent.social.find((s) => s.kind === "twitter")?.href;

export const metadata: Metadata = {
	title: metadataContent.title,
	description: metadataContent.description,
	icons: {
		icon: [
			{ url: "/favicon.ico", type: "image/x-icon", sizes: "32x32" },
			{ url: "/icon.svg", type: "image/svg+xml", sizes: "any" },
		],
		apple: { url: "/apple-icon.png", type: "image/png", sizes: "180x180" },
	},
	openGraph,
	twitter: { card: "summary_large_image", site: twitter, creator: twitter },
	verification: { google: googleSiteId },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

interface SiteLayoutProps {
	children: ReactNode;
}

/**
 * Layout for pages with content from the cms. All other pages still use the pages router, see
 * `pages/_app.tsx`.
 */
export default async function SiteLayout(props: Readonly<SiteLayoutProps>): Promise<ReactNode> {
	const { children } = props;

	const messages = await load(defaultLocale, ["common"]);
	const { isEnabled: isPreview } = await draftMode();

	return (
		<html className="font-body antialiased" lang={defaultLocale}>
			<head>
				<PreloadData />
				<style>{`:root{--_font-body:${fonts.body.style.fontFamily};}`}</style>
			</head>
			<body>
				<AnalyticsScript />
				<AppShell messages={messages}>
					{isPreview ? <PreviewNotice /> : null}
					{children}
				</AppShell>
			</body>
		</html>
	);
}
