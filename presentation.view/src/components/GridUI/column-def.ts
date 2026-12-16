import type { ReactNode } from "react";

export interface ColumnDef<T> {
	field: keyof T;
	header: string;
	sortable?: boolean;
	sortKey?: string;
	filterable?: boolean;
	filterKey?: string;
	filterType?: "text" | "number" | "boolean" | "date" | "select";
	render?: (row: T, index: number) => ReactNode;
	width?: string | number;
	align?: "left" | "center" | "right";
	className?: string;
	headerClassName?: string;
}

const defaultColumnDef: Partial<ColumnDef<any>> = {
	sortable: true,
	filterable: true,
	filterType: "text",
	align: "right",
};

export function createColumn<T>(col: ColumnDef<T>): ColumnDef<T> {
	return { ...defaultColumnDef, ...col };
}

export function defineColumns<T>(columns: ColumnDef<T>[]): ColumnDef<T>[] {
	return columns.map(createColumn);
}
