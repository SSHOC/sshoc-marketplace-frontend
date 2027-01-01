import { createAdminPage } from "@acdh-oeaw/cms/next/admin";

import { EntryEditor } from "@/lib/cms/entry-editor";
import { options } from "@/lib/cms/options";
import { cms } from "@/lib/cms/server";

export default createAdminPage(cms, { ...options, EntryEditor });
