import type { GetStaticPropsContext, GetStaticPropsResult } from "next";
import { type Messages, useTranslations } from "next-intl";
import { Fragment, type ReactNode } from "react";

import { NotFoundScreen } from "@/components/error/NotFoundScreen";
import { PageMetadata } from "@/components/metadata/page-metadata";
import type { PageComponent } from "@/lib/core/app/types";
import { getLocale } from "@/lib/core/i18n/getLocale";
import { load } from "@/lib/core/i18n/load";

export namespace NotFoundPage {
	export type PathParamsInput = Record<string, never>;
	export type PathParams = StringParams<PathParamsInput>;
	export type SearchParamsInput = Record<string, never>;
	export type Props = {
		messages: Messages;
	};
}

export async function getStaticProps(
	context: GetStaticPropsContext<NotFoundPage.PathParams>,
): Promise<GetStaticPropsResult<NotFoundPage.Props>> {
	const locale = getLocale(context);
	const messages = await load(locale, ["common"]);

	return {
		props: {
			messages,
		},
	};
}

export default function NotFoundPage(_props: NotFoundPage.Props): ReactNode {
	const t = useTranslations();

	const title = t("common.pages.page-not-found");

	return (
		<Fragment>
			<PageMetadata noindex title={title} />
			<NotFoundScreen />
		</Fragment>
	);
}

const Page: PageComponent<NotFoundPage.Props> = NotFoundPage;

Page.getLayout = undefined;
