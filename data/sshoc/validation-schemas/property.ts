import { z } from "zod";

import { propertyTypeType } from "@/data/sshoc/api/property";
import {
	booleanString,
	integerString,
	isoDateString,
	numberString,
} from "@/data/sshoc/validation-schemas/common";
import { conceptRefSchema } from "@/data/sshoc/validation-schemas/vocabulary";

export const propertyInputConceptSchema = z.object({
	type: z.object({
		code: z.string(),
		type: z.literal("concept"),
	}),
	concept: conceptRefSchema,
	// value: z.never(),
});

export const propertyInputScalarSchema = z.lazy(() =>
	z
		.object({
			type: z.object({
				code: z.string(),
				type: z.enum(
					propertyTypeType.filter((type) => {
						return type !== "concept";
					}) as unknown as Exclude<typeof propertyTypeType, "concept">,
				),
			}),
			// concept: z.never(),
			value: z.string().min(1).max(2048),
		})
		// TODO: Use `superRefine` to add custom error type.
		// TODO: could also add more types to discriminated union which can be checked individually,
		// e.g. { type: { type: z.literal('url') }, value: z.string().url() }
		.superRefine((data, context) => {
			const isValid = () => {
				switch (data.type.type) {
					case "boolean":
						return booleanString.safeParse(data.value).success;
					case "date":
						return isoDateString.safeParse(data.value).success;
					case "float":
						return numberString.safeParse(data.value).success;
					case "int":
						return integerString.safeParse(data.value).success;
					case "string":
						return z.string().safeParse(data.value).success;
					case "url":
						return z.string().url().safeParse(data.value).success;
					default:
						return true;
				}
			};
			if (!isValid()) {
				context.addIssue({
					code: "custom",
					path: ["value"],
					params: { invalidValue: true, type: data.type.type },
				});
			}
		}),
);

export const propertyInputSchema = propertyInputConceptSchema.or(propertyInputScalarSchema);

// TODO: `zod` as of v3.12 does not support nested fields as discriminator.
// z.discriminatedUnion('type.type', [propertyInputConceptSchema, propertyInputScalarSchema])

const propertyTypeInputBaseSchema = z.object({
	label: z.string().min(1),
	groupName: z.string().optional(),
	hidden: z.boolean().optional(),
	ord: z.number().optional(),
});

const propertyTypeConceptInputSchema = propertyTypeInputBaseSchema.extend({
	type: z.literal("concept"),
	allowedVocabularies: z.array(z.string()).optional(),
});

const propertyTypeScalarInputSchema = propertyTypeInputBaseSchema.extend({
	type: z.enum(["string", "url", "int", "float", "date", "boolean"]),
});

/**
 * Only concept-based property types have `allowedVocabularies`, so they are removed for other types.
 * The API does not reject them when updating a property type.
 */
export const propertyTypeInputSchema = z.discriminatedUnion("type", [
	propertyTypeConceptInputSchema,
	propertyTypeScalarInputSchema,
]);

/**
 * The API rejects `allowedVocabularies` for property types which are not concept-based, even when
 * empty, so they are removed.
 */
export const propertyTypeCreateInputSchema = z.discriminatedUnion("type", [
	propertyTypeConceptInputSchema.extend({ code: z.string() }),
	propertyTypeScalarInputSchema.extend({ code: z.string() }),
]);
