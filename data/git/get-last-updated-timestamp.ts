import { createUrl, createUrlSearchParams, log, request } from "@acdh-oeaw/lib";
import { cacheLife } from "next/cache";

import { env } from "@/config/env.config";
import { gitHubTokenProvider } from "@/lib/cms/server";
import type { IsoDateString } from "@/lib/core/types";

const repo = env.NEXT_PUBLIC_GITHUB_REPOSITORY;

interface GitHubCommit {
	commit: { committer: { date: string } | null };
}

/** `GITHUB_TOKEN` is only available at build time, the github app of the cms only at runtime. */
async function getToken(): Promise<string | undefined> {
	return gitHubTokenProvider != null ? gitHubTokenProvider.getToken() : env.GITHUB_TOKEN;
}

async function getCommits(filePath: string) {
	const url = createUrl({
		baseUrl: "https://api.github.com",
		pathname: `/repos/${repo}/commits`,
		searchParams: createUrlSearchParams({ path: filePath, per_page: 1 }),
	});

	const token = await getToken();
	const headers = token != null ? { authorization: `Bearer ${token}` } : undefined;

	if (token == null) {
		log.warn("Fetching last updated timestamps without access token.");
	}

	const { value, error } = await request<Array<GitHubCommit>>(url, {
		headers,
		responseType: "json",
		timeout: 10_000,
	});
	if (error != null) throw error;

	return value.data;
}

/** Returns `null` when the request fails, which should not break the page. */
export async function getLastUpdatedTimestamp(filePath: string): Promise<IsoDateString | null> {
	"use cache";

	if (env.NODE_ENV !== "production") {
		cacheLife("days");

		return new Date().toISOString();
	}

	try {
		const [lastCommit] = await getCommits(filePath);
		const timestamp = lastCommit?.commit.committer?.date;

		if (timestamp != null) {
			cacheLife("days");

			return new Date(timestamp).toISOString();
		}

		log.warn(`No last updated timestamp found for "${filePath}".`);
	} catch (error) {
		log.error(`Failed to fetch last updated timestamp for "${filePath}".\n`, String(error));
	}

	/** Try again soon. */
	cacheLife("minutes");

	return null;
}
