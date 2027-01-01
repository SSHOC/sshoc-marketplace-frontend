import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { AboutScreen } from "@/components/about/AboutScreen";
import { createPageMetadata } from "@/lib/cms/create-page-metadata";
import { getCollectionPage, getPageParams } from "@/lib/cms/get-page";

interface AboutPageProps {
	params: Promise<{ id: string }>;
}

/** All known pages are prerendered, so there is no need for a loading state. */
export const instant = false;

export function generateStaticParams(): Promise<Array<{ id: string }>> {
	return getPageParams("about-pages");
}

export async function generateMetadata(props: Readonly<AboutPageProps>): Promise<Metadata> {
	const { id } = await props.params;
	const page = await getCollectionPage("about-pages", id);

	if (page == null) {
		notFound();
	}

	return createPageMetadata({ pathname: `/about/${id}`, title: page.title });
}

export default async function AboutPage(props: Readonly<AboutPageProps>): Promise<ReactNode> {
	const { id } = await props.params;
	const page = await getCollectionPage("about-pages", id);

	if (page == null) {
		notFound();
	}

	return <AboutScreen id={id} page={page} />;
}
