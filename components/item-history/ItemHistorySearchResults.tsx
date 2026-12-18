import css from "@/components/item-history/ItemHistorySearchResults.module.css";

import { HttpError } from "@acdh-oeaw/api-client-sshoc";
import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { NoSearchResultsFound } from "@/components/common/NoSearchResultsFound";
import { ItemHistorySearchResult } from "@/components/item-history/ItemHistorySearchResult";
import type { ItemCategory, ItemHistoryEntry } from "@/data/sshoc/api/item";
import { Centered } from "@/lib/core/ui/Centered/Centered";
import { LoadingIndicator } from "@/lib/core/ui/LoadingIndicator/LoadingIndicator";

export interface ItemHistorySearchResultsProps {
	items: UseQueryResult<Array<ItemHistoryEntry>, Error>;
}

export function ItemHistorySearchResults(props: ItemHistorySearchResultsProps): ReactNode {
	const { items } = props;

	if (items.isError && HttpError.is(items.error) && items.error.response.status === 404) {
		return (
			<section className={css["container"]} data-state="empty">
				<NoSearchResultsFound />
			</section>
		);
	}

	if (items.data == null) {
		return (
			<section className={css["container"]} data-state="loading">
				<Centered>
					<LoadingIndicator />
				</Centered>
			</section>
		);
	}

	if (items.data.length === 0) {
		return (
			<section className={css["container"]} data-state="empty">
				<NoSearchResultsFound />
			</section>
		);
	}

	return (
		<section className={css["container"]}>
			<ol role="list" className={css["search-results"]}>
				{items.data.map((item) => {
					if (item.category === "step") {
						return null;
					}

					return (
						<li key={[item.persistentId, item.id].join("+")}>
							<ItemHistorySearchResult
								item={item as ItemHistoryEntry & { category: ItemCategory }}
							/>
						</li>
					);
				})}
			</ol>
		</section>
	);
}
