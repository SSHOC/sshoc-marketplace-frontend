import { useError } from "@stefanprobst/next-error-boundary";
import type { ReactNode } from "react";

import { getErrorMessage } from "@/data/sshoc/utils/get-error-message";
import { Centered } from "@/lib/core/ui/Centered/Centered";
import { FullPage } from "@/lib/core/ui/FullPage/FullPage";

export function ErrorFallback(): ReactNode {
	const { error } = useError();

	return (
		<FullPage>
			<Centered>
				<div role="alert">
					<p>{getErrorMessage(error) ?? "Something went wrong."}</p>
				</div>
			</Centered>
		</FullPage>
	);
}
