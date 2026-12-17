import { createUrl, createUrlSearchParams, log, request } from "@acdh-oeaw/lib";

import { env } from "@/config/env.config";

const repo = env.NEXT_PUBLIC_GITHUB_REPOSITORY;

interface GitHubCommit {
	commit: { committer: { date: string } | null };
}

async function getCommits(filePath: string) {
	const url = createUrl({
		baseUrl: "https://api.github.com",
		pathname: `/repos/${repo}/commits`,
		searchParams: createUrlSearchParams({ path: filePath }),
	});

	const token = env.GITHUB_TOKEN;
	const headers = token != null ? { authorization: `Bearer ${token}` } : undefined;

	if (token == null) {
		log.warn("Fetching last updated timestamps without access token.");
	}

	const { value, error } = await request<Array<GitHubCommit>>(url, {
		headers,
		responseType: "json",
		timeout: false,
	});
	if (error != null) throw error;

	return value.data;
}

export async function getLastUpdatedTimestamp(filePath: string): Promise<Date> {
	if (env.NODE_ENV !== "production") {
		return new Date();
	}

	const commits = await getCommits(filePath);
	const [lastCommit] = commits;
	const timestamp = lastCommit?.commit.committer?.date;

	if (timestamp == null) {
		log.warn("Failed to fetch last updated timestamp, using current date.");
		return new Date();
	}

	return new Date(timestamp);
}
