import { z } from "zod";

export const sourceRefSchema = z.object({
	id: z.number(),
});

export const sourceInputSchema = z
	.object({
		label: z.string().min(1).max(255),
		url: z.string().url().max(255),
		urlTemplate: z.string().url().max(255),
	})
	.refine(
		(data) => {
			if (!data.urlTemplate.includes("{source-item-id}")) {
				return false;
			}
			return true;
		},
		{
			message: 'Must include "{source-item-id}"',
			path: ["urlTemplate"],
			params: { code: "missingSourceItemId" },
		},
	);
