import { log } from "@acdh-oeaw/lib";
import { createEnv, ValidationError } from "@acdh-oeaw/validate-env/next";
import * as v from "valibot";

function parseEnvironment<T extends v.GenericSchema>(schema: T, input: unknown): v.InferOutput<T> {
	try {
		return v.parse(schema, input);
	} catch (error) {
		if (v.isValiError(error)) {
			const message = "Invalid environment variables";
			log.error(`${message}:`, v.flatten(error.issues).nested);
			const validationError = new ValidationError(message);
			delete validationError.stack;
			throw validationError;
		}
		throw error;
	}
}

export const env = createEnv({
	schemas: {
		system(input) {
			const Schema = v.object({
				NODE_ENV: v.optional(v.picklist(["development", "production", "test"]), "production"),
			});

			return parseEnvironment(Schema, input);
		},
		private(input) {
			const Schema = v.object({
				BUILD_MODE: v.optional(v.picklist(["export", "standalone"])),
				BUNDLE_ANALYZER: v.optional(v.picklist(["disabled", "enabled"]), "disabled"),
				CI: v.optional(v.pipe(v.unknown(), v.transform(Boolean), v.boolean())),
				CMS_GITHUB_APP_ID: v.optional(v.pipe(v.string(), v.nonEmpty())),
				CMS_GITHUB_APP_INSTALLATION_ID: v.optional(v.pipe(v.string(), v.nonEmpty())),
				CMS_GITHUB_APP_PRIVATE_KEY: v.optional(v.pipe(v.string(), v.nonEmpty())),
				CMS_GITHUB_CLIENT_ID: v.optional(v.pipe(v.string(), v.nonEmpty())),
				CMS_GITHUB_CLIENT_SECRET: v.optional(v.pipe(v.string(), v.nonEmpty())),
				CMS_GITHUB_REPOSITORY: v.optional(v.pipe(v.string(), v.nonEmpty())),
				CMS_GITHUB_WEBHOOK_SECRET: v.optional(v.pipe(v.string(), v.nonEmpty())),
				CMS_MODE: v.optional(v.picklist(["github", "local"]), "local"),
				CMS_SESSION_SECRET: v.optional(v.pipe(v.string(), v.minLength(32))),
				GITHUB_TOKEN: v.optional(v.pipe(v.string(), v.nonEmpty())),
				NEXT_PHASE: v.optional(v.string()),
				NEXT_RUNTIME: v.optional(v.picklist(["edge", "nodejs"])),
				REVALIDATION_TOKEN: v.pipe(v.string(), v.nonEmpty()),
				SMTP_PORT: v.optional(
					v.pipe(v.string(), v.transform(Number), v.number(), v.integer(), v.minValue(1)),
				),
				SMTP_SERVER: v.optional(v.pipe(v.string(), v.nonEmpty())),
				SSHOC_CONTACT_EMAIL_ADDRESS: v.optional(v.pipe(v.string(), v.email())),
			});

			return parseEnvironment(Schema, input);
		},
		public(input) {
			const Schema = v.object({
				NEXT_PUBLIC_API_BASE_URL: v.pipe(v.string(), v.url()),
				NEXT_PUBLIC_APP_BASE_URL: v.pipe(v.string(), v.url()),
				NEXT_PUBLIC_BOTS: v.optional(v.picklist(["disabled", "enabled"]), "disabled"),
				NEXT_PUBLIC_GITHUB_REPOSITORY: v.optional(v.pipe(v.string(), v.nonEmpty())),
				NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: v.optional(v.pipe(v.string(), v.nonEmpty())),
				// NEXT_PUBLIC_IMPRINT_SERVICE_BASE_URL: v.pipe(v.string(), v.url()),
				NEXT_PUBLIC_MATOMO_BASE_URL: v.optional(v.pipe(v.string(), v.url())),
				NEXT_PUBLIC_MATOMO_ID: v.optional(
					v.pipe(v.string(), v.transform(Number), v.number(), v.integer(), v.minValue(1)),
				),
				// NEXT_PUBLIC_REDMINE_ID: v.pipe(
				// 	v.string(),
				// 	v.transform(Number),
				// 	v.number(),
				// 	v.integer(),
				// 	v.minValue(1),
				// ),
			});

			return parseEnvironment(Schema, input);
		},
	},
	environment: {
		BUILD_MODE: process.env.BUILD_MODE,
		BUNDLE_ANALYZER: process.env.BUNDLE_ANALYZER,
		CI: process.env.CI,
		CMS_GITHUB_APP_ID: process.env.CMS_GITHUB_APP_ID,
		CMS_GITHUB_APP_INSTALLATION_ID: process.env.CMS_GITHUB_APP_INSTALLATION_ID,
		CMS_GITHUB_APP_PRIVATE_KEY: process.env.CMS_GITHUB_APP_PRIVATE_KEY,
		CMS_GITHUB_CLIENT_ID: process.env.CMS_GITHUB_CLIENT_ID,
		CMS_GITHUB_CLIENT_SECRET: process.env.CMS_GITHUB_CLIENT_SECRET,
		CMS_GITHUB_REPOSITORY: process.env.CMS_GITHUB_REPOSITORY,
		CMS_GITHUB_WEBHOOK_SECRET: process.env.CMS_GITHUB_WEBHOOK_SECRET,
		CMS_MODE: process.env.CMS_MODE,
		CMS_SESSION_SECRET: process.env.CMS_SESSION_SECRET,
		GITHUB_TOKEN: process.env.GITHUB_TOKEN,
		NEXT_PHASE: process.env.NEXT_PHASE,
		NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
		NEXT_PUBLIC_APP_BASE_URL: process.env.NEXT_PUBLIC_APP_BASE_URL,
		NEXT_PUBLIC_BOTS: process.env.NEXT_PUBLIC_BOTS,
		NEXT_PUBLIC_GITHUB_REPOSITORY: process.env.NEXT_PUBLIC_GITHUB_REPOSITORY,
		NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
		// NEXT_PUBLIC_IMPRINT_SERVICE_BASE_URL: process.env.NEXT_PUBLIC_IMPRINT_SERVICE_BASE_URL,
		NEXT_PUBLIC_MATOMO_BASE_URL: process.env.NEXT_PUBLIC_MATOMO_BASE_URL,
		NEXT_PUBLIC_MATOMO_ID: process.env.NEXT_PUBLIC_MATOMO_ID,
		// NEXT_PUBLIC_REDMINE_ID: process.env.NEXT_PUBLIC_REDMINE_ID,
		NEXT_RUNTIME: process.env.NEXT_RUNTIME,
		NODE_ENV: process.env.NODE_ENV,
		REVALIDATION_TOKEN: process.env.REVALIDATION_TOKEN,
		SMTP_PORT: process.env.SMTP_PORT,
		SMTP_SERVER: process.env.SMTP_SERVER,
		SSHOC_CONTACT_EMAIL_ADDRESS: process.env.SSHOC_CONTACT_EMAIL_ADDRESS,
	},
	validation: v.parse(
		v.optional(v.picklist(["disabled", "enabled", "public"]), "enabled"),
		process.env.ENV_VALIDATION,
	),
});
