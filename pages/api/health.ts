import type { NextApiRequest, NextApiResponse } from "next";

/** Used by kubernetes liveness and readiness probes, see `.github/auto-deploy-values.yaml`. */
export default function handler(_request: NextApiRequest, response: NextApiResponse): void {
	response.status(200).json({ status: "ok" });
}
