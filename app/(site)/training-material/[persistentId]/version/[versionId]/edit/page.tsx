import type { Metadata } from "next";
import { createTranslator } from "next-intl";
import type { ReactNode } from "react";

import { EditTrainingMaterialVersionScreen } from "@/components/item-form/EditTrainingMaterialVersionScreen";
import { defaultLocale } from "@/config/i18n.config";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { ProtectedPage } from "@/lib/core/auth/ProtectedPage";
import { load } from "@/lib/core/i18n/load";

interface EditTrainingMaterialVersionPageProps {
	params: Promise<{ persistentId: string; versionId: string }>;
}

/** Depends on the signed-in user, so everything is fetched on the client. */
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
	const messages = await load(defaultLocale, ["authenticated", "common"]);
	const t = createTranslator({ locale: defaultLocale, messages });

	return createPageMetadata({
		noindex: true,
		pathname: "/training-material",
		title: t("authenticated.forms.edit-item", {
			item: t("common.item-categories.training-material.one"),
		}),
	});
}

export default async function EditTrainingMaterialVersionPage(
	props: Readonly<EditTrainingMaterialVersionPageProps>,
): Promise<ReactNode> {
	const { persistentId, versionId } = await props.params;

	return (
		<ProtectedPage roles={["administrator", "moderator", "contributor"]}>
			<EditTrainingMaterialVersionScreen
				persistentId={persistentId}
				versionId={Number(versionId)}
			/>
		</ProtectedPage>
	);
}
