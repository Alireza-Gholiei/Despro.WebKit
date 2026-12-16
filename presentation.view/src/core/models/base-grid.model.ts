/**
 * مقدار عددی enum باید با enum سمت بک‌اند یکی باشد.
 * (utilities_1: 0/1 — utilities_2: 1/2) → قبل از انتشار با .NET چک شود.
 */
export enum OrderType {
	Ascending = 1,
	Descending = 2,
}

export const DEFAULT_GRID_LIMIT = 10;

export class FilterParam {
	constructor(key?: string, value?: string) {
		this.Key = key;
		this.Value = value;
	}

	Key?: string;
	Value?: string;
	Operator?: string;
	SearchExpression?: boolean;
}

export class BaseGrid {
	CurrentPage: number = 1;
	Limit: number = DEFAULT_GRID_LIMIT;
	OrderField: string = "Id";
	OrderType: OrderType = OrderType.Descending;
	FilterParam: FilterParam[] = [];
}

export function createBaseGrid(limit: number = DEFAULT_GRID_LIMIT): BaseGrid {
	return {
		CurrentPage: 1,
		Limit: limit,
		OrderField: "Id",
		OrderType: OrderType.Descending,
		FilterParam: [],
	};
}

export class GridData<TData> extends BaseGrid {
	Data: TData[] = [];
	EntityCount: number = 0;
	PageCount: number = 1;
}
