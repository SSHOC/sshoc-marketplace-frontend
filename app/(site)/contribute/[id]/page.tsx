import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { ContributeScreen } from "@/components/contribute/ContributeScreen";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { getCollectionPage, getPageParams } from "@/lib/cms/get-page";

interface ContributePageProps {
	params: Promise<{ id: string }>;
}

/** All known pages are prerendered, so there is no need for a loading state. */
export const instant = false;

export function generateStaticParams(): Promise<Array<{ id: string }>> {
	return getPageParams("contribute-pages");
}

export async function generateMetadata(props: Readonly<ContributePageProps>): Promise<Metadata> {
	const { id } = await props.params;
	const page = await getCollectionPage("contribute-pages", id);

	if (page == null) {
		notFound();
	}

	return createPageMetadata({ pathname: `/contribute/${id}`, title: page.title });
}

export default async function ContributePage(
	props: Readonly<ContributePageProps>,
): Promise<ReactNode> {
	const { id } = await props.params;
	const page = await getCollectionPage("contribute-pages", id);

	if (page == null) {
		notFound();
	}

	return <ContributeScreen id={id} page={page} />;
}
