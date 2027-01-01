import type { ReactNode } from "react";

import type { RichTextBlocks } from "@/config/cms.config";

type MetadataTableProps = RichTextBlocks["metadataTable"];

export function MetadataTable(props: Readonly<MetadataTableProps>): ReactNode {
	const { columns, groups } = props;

	return (
		<table data-metadata-table={true}>
			<thead>
				<tr>
					{columns.map((column, index) => {
						return <th key={index}>{column}</th>;
					})}
				</tr>
			</thead>
			{groups.map((group, index) => {
				return (
					<tbody key={index}>
						<tr>
							<th colSpan={columns.length} scope="rowgroup">
								{group.label}
							</th>
						</tr>
						{group.rows.map((row, index) => {
							return (
								<tr key={index}>
									<th scope="row">{row.label}</th>
									{row.cells.map((cell, index) => {
										/** Only cells with text are styled, see `Prose.module.css`. */
										return (
											<td key={index} colSpan={cell.text !== "" ? (cell.span ?? 1) : undefined}>
												{cell.text}
											</td>
										);
									})}
								</tr>
							);
						})}
					</tbody>
				);
			})}
		</table>
	);
}
