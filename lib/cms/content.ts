import { createGetContent } from "@acdh-oeaw/cms/next";

import { cms } from "@/lib/cms/server";

/** Must be called in a function or component with `"use cache"`. Returns drafts in previews. */
export const getContent = createGetContent(cms);
