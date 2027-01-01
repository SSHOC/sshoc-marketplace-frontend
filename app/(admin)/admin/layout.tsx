import { createAdminLayout } from "@acdh-oeaw/cms/next/admin";

import { options } from "@/lib/cms/options";
import { cms } from "@/lib/cms/server";

export default createAdminLayout(cms, options);
