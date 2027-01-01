"use client";

import { createUrlSearchParams } from "@acdh-oeaw/lib";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { usePathname } from "@/lib/core/navigation/usePathname";

/** Previews apply to the whole site, until they are ended. */
export function PreviewNotice(): ReactNode {
	const t = useTranslations();
	const pathname = usePathname();

	return (
		<aside className="fixed inset-x-0 bottom-0 z-10 flex justify-center gap-x-4 bg-primary-750 px-8 py-3 text-sm text-neutral-0">
			<p>{t("common.preview.message")}</p>
			{/* Must not be a `Link`, which could be prefetched, and end the preview. */}
			{/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
			<a
				className="underline"
				href={`/api/cms/preview/exit?${createUrlSearchParams({ returnTo: pathname })}`}
			>
				{t("common.preview.exit")}
			</a>
		</aside>
	);
}
