import { createCms } from "@acdh-oeaw/cms";
import {
	createAllowAllAuthorizer,
	createCachedAuthorizer,
	createGitHubRepositoryAuthorizer,
} from "@acdh-oeaw/cms/auth";
import { createDevelopmentAuthProvider } from "@acdh-oeaw/cms/auth/development";
import { createGitHubAuthProvider } from "@acdh-oeaw/cms/auth/github";
import { createSingleton } from "@acdh-oeaw/cms/next";
import { createFilesystemStorage } from "@acdh-oeaw/cms/storage/filesystem";
import {
	createAppTokenProvider,
	createGitHubClient,
	createGitHubStorage,
	type TokenProvider,
} from "@acdh-oeaw/cms/storage/github";
import { createGitHubWebhook } from "@acdh-oeaw/cms/webhooks/github";

import { config } from "@/config/cms.config";
import { env } from "@/config/env.config";

function getRequired(name: keyof typeof env): string {
	const value = env[name];

	if (typeof value !== "string" || value === "") {
		throw new Error(`The environment variable \`${name}\` is required with \`CMS_MODE="github"\`.`);
	}

	return value;
}

function createLocalCms() {
	return createCms({
		config,
		baseUrl: env.NEXT_PUBLIC_APP_BASE_URL,
		storage: createFilesystemStorage({ root: process.cwd() }),
		/** Signs in anyone, and is refused outside of `next dev`. */
		auth: () => {
			return {
				provider: createDevelopmentAuthProvider(),
				authorizer: createAllowAllAuthorizer(),
				secret: "only-used-in-the-development-server",
			};
		},
	});
}

function createRemoteCms(auth: TokenProvider) {
	const client = createGitHubClient({
		repository: getRequired("CMS_GITHUB_REPOSITORY"),
		auth,
	});
	const storage = createGitHubStorage({ client });
	const webhookSecret = env.CMS_GITHUB_WEBHOOK_SECRET;

	return createCms({
		config,
		baseUrl: env.NEXT_PUBLIC_APP_BASE_URL,
		storage,
		auth: () => {
			return {
				provider: createGitHubAuthProvider({
					clientId: getRequired("CMS_GITHUB_CLIENT_ID"),
					clientSecret: getRequired("CMS_GITHUB_CLIENT_SECRET"),
				}),
				/** The roles "admin" and "maintain" can publish, "write" can save drafts and request reviews. */
				authorizer: createCachedAuthorizer(createGitHubRepositoryAuthorizer(client), {
					ttl: 60 * 1000,
				}),
				secret: getRequired("CMS_SESSION_SECRET"),
			};
		},
		webhooks:
			webhookSecret != null
				? { github: createGitHubWebhook({ secret: webhookSecret, storage }) }
				: {},
	});
}

/** Content is part of the build context, so building needs neither secrets nor requests to GitHub. */
const isBuild = env.NEXT_PHASE === "phase-production-build";

/**
 * Without GitHub, deployments only serve the content they were built with: there is no admin ui, and
 * no webhook. Editing local files is only possible in `next dev`.
 */
export const isCmsEnabled = env.CMS_MODE === "github" || env.NODE_ENV === "development";

/** Access tokens of the github app, only available at runtime, and with `CMS_MODE="github"`. */
export const gitHubTokenProvider = createSingleton("github-token-provider", () => {
	return env.CMS_MODE === "github" && !isBuild
		? createAppTokenProvider({
				appId: getRequired("CMS_GITHUB_APP_ID"),
				installationId: getRequired("CMS_GITHUB_APP_INSTALLATION_ID"),
				privateKey: getRequired("CMS_GITHUB_APP_PRIVATE_KEY"),
			})
		: null;
});

export const cms = createSingleton("cms", () => {
	return gitHubTokenProvider != null ? createRemoteCms(gitHubTokenProvider) : createLocalCms();
});
